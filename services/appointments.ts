import {
  collection,
  doc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { firestore } from "@/firebaseconfig";

export type AppointmentInput = {
  userId: string;
  customerName: string;
  customerEmail: string;
  artistId: string;
  artistName: string;
  serviceName: string;
  serviceDescription: string;
  servicePrice: string;
  serviceDuration: string;
  appointmentDate: string;
  appointmentTime: string;
};

export type Appointment = AppointmentInput & {
  id: string;
};

function requireFirestore() {
  if (!firestore) {
    throw new Error(
      "Firebase is not configured. Add the EXPO_PUBLIC_FIREBASE_* values before booking."
    );
  }
  return firestore;
}

export async function createAppointment(input: AppointmentInput) {
  const database = requireFirestore();
  const appointmentRef = doc(collection(database, "appointments"));
  const startHour = Number(input.appointmentTime.slice(0, 2));
  const durationMinutes = Number(input.serviceDuration.match(/\d+/)?.[0] ?? 60);
  const blockCount = Math.max(1, Math.ceil(durationMinutes / 60));
  const slotRefs = Array.from({ length: blockCount }, (_, index) => {
    const hour = String(startHour + index).padStart(2, "0");
    const time = `${hour}:00`;
    const slotId = encodeURIComponent(
      `${input.artistId}_${input.appointmentDate}_${time}`
    );
    return { ref: doc(database, "appointmentSlots", slotId), time };
  });

  await runTransaction(database, async (transaction) => {
    const occupiedSlots = await Promise.all(
      slotRefs.map(({ ref }) => transaction.get(ref))
    );
    if (occupiedSlots.some((slot) => slot.exists())) {
      throw new Error("That time was just booked. Please choose another available time.");
    }

    transaction.set(appointmentRef, {
      ...input,
      createdAt: serverTimestamp(),
    });
    slotRefs.forEach(({ ref, time }) => {
      transaction.set(ref, {
        artistId: input.artistId,
        appointmentDate: input.appointmentDate,
        appointmentTime: time,
        bookingId: appointmentRef.id,
      });
    });
  });
  return appointmentRef.id;
}

export async function getAppointmentsForUser(userId: string): Promise<Appointment[]> {
  const database = requireFirestore();
  const results = await getDocs(
    query(collection(database, "appointments"), where("userId", "==", userId))
  );
  return results.docs
    .map((document) => ({ id: document.id, ...document.data() }) as Appointment)
    .sort((left, right) =>
      `${right.appointmentDate} ${right.appointmentTime}`.localeCompare(
        `${left.appointmentDate} ${left.appointmentTime}`
      )
    );
}

export async function getBookedTimesForDate(date: string, artistId: string) {
  const database = requireFirestore();
  const results = await getDocs(
    query(collection(database, "appointmentSlots"), where("appointmentDate", "==", date))
  );
  return results.docs
    .map((document) => document.data())
    .filter((appointment) => appointment.artistId === artistId)
    .map((appointment) => appointment.appointmentTime)
    .filter((time): time is string => typeof time === "string");
}
