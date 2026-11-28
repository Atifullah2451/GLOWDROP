import { getAuth } from "firebase/auth";
import { firebaseApp } from "@/firebaseconfig";

export const auth = firebaseApp ? getAuth(firebaseApp) : null;
