import { headers } from "next/headers";
import { Webhook } from 'svix';
import { WebhookEvent } from '@clerk/nextjs/server';
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
    const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;
    if (!WEBHOOK_SECRET) {
        throw new Error("Please add webhook secret in your env file");
    }

    // Data sent from the server
    const headerPayload = headers();
    const svixId = (await headerPayload).get("svix-id");
    const svixTsm = (await headerPayload).get("svix-timestamp");
    const svixSign = (await headerPayload).get("svix-signature");

    if (!svixId || !svixTsm || !svixSign) {
        return new Response("svix data not found on headers", {
            status: 400,
        });
    }

    const payload = await req.json();
    const body = JSON.stringify(payload);
    const wh = new Webhook(WEBHOOK_SECRET);

    let evt: WebhookEvent;

    try {
        evt = wh.verify(body, {
            "svix-id": svixId,
            "svix-timestamp": svixTsm,
            "svix-signature": svixSign,
        }) as WebhookEvent;
    } catch (error) {
        console.error("Error verifying webhook:", error);
        return new Response("Error occurred", {
            status: 400,
        });
    }

    const { id } = evt.data;
    const eventType = evt.type;

    console.log(`Webhook with an ID of ${id} and type of ${eventType}`);
    console.log("Webhook body:", body);

    if (eventType === "user.created") {
        try {
            const { primary_email_address_id, email_addresses } = evt.data;
            // console.log(email_addresses, primary_email_address_id);
            const primaryEmail = email_addresses.find((email) => email.id === primary_email_address_id);

            console.log("Primary email:", primaryEmail);
            console.log("Email addresses:", primaryEmail?.email_address);

            if (!primaryEmail) {
                console.error("No primary email found");
                return new Response("No primary email found", { status: 400 });
            }

            //create new user in the database
            const newUser = await prisma.user.create({
                data: {
                    id: evt.data.id,
                    email: primaryEmail.email_address,
                    isSubscribed: false,
                },
            });
            console.log("New user created successfully!", newUser);
        } catch (error) {
            console.error("Error creating user in database:", error);
            return new Response("Error creating user", { status: 500 });
        }
        return new Response("Webhook received successfully", { status: 200 });
    }

}