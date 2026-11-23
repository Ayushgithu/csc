import admin from "firebase-admin";
// import { firebaseConfig } from "./client";
export const runtime = "nodejs";



const serviceAccount: admin.ServiceAccount = {
    projectId: process.env.PROJECT_ID!,
    privateKey: process.env.PRIVATE_KEY!,
    clientEmail: process.env.CLIENT_EMAIL!,
};
// firebaseConfig

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        databaseURL:
            process.env.NEXT_PUBLIC_URL_DB_URL ||
            process.env.NEXT_PUBLIC_URL_DATABASE_URL ||
            undefined,
    });
}

export const db = admin.database();
