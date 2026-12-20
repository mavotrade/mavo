# Mavo demo bookings

1. Extract this ZIP and put its contents at the root of the GitHub project connected to Vercel. Keep the public and api folders intact.
2. Connect a Neon Postgres database to that project. Check that DATABASE_URL is set in the Vercel project environment. Keep the connection string private.
3. Deploy using the Other framework preset. The build creates the mavo_bookings table. If the first build happened before connecting Neon, redeploy.
4. Book a test time on the deployment. Open the mavo_bookings table in Neon to check the phone number and time. Delete your test row to reopen the slot.

## Taking calls

Check the table regularly. Slot and created are stored in UTC. Visitors see their own local time. Call each visitor at their reserved time. There are no automatic calls, emails, SMS reminders or external calendar checks. Remove cancelled bookings from the table to free their time. Keep access restricted to your team and delete contact details when no longer needed.

Each demo lasts 30 minutes. The calendar offers weekdays including holidays from 4 PM until 7 PM Winnipeg time with two hours of notice and a four-week window. To change the hours in service.mjs adjust the hour comparison.

This deployment has a separate database from the private ChatGPT Site. Use only one for customer bookings to prevent scheduling conflicts. Before sharing publicly, consider adding spam protection and publish your contact and privacy information.

## Contact messages

Open mavo_messages in Neon to see contact requests. Reply manually to the email provided. This form stores requests privately and does not send email notifications. Visitors can search for their city to see local availability and enter a time such as 430 or 4:30, then choose AM or PM. If a city is missing, use a nearby city in the same time zone. Booking times are still saved in UTC.

## Private dashboard at /admin

This Vercel copy uses separate credentials from the ChatGPT-hosted version. Set ADMIN_OWNER_PASSWORD and ADMIN_PARTNER_PASSWORD in Vercel as sensitive server environment variables. Use a different randomly generated password of at least 20 characters for each person. Never commit them or use a public variable. Redeploy, then open /admin over HTTPS. The usernames are owner and partner. An unset or short password disables that account. Remove a variable and redeploy to revoke access. Protect or remove older deployments that still have old credentials. Use a private browser window on shared devices and close all private windows after use.

The dashboard reads the bookings and contact messages from this deployment's Neon database. Reply opens your mail app. Call opens the phone app. The dashboard does not send messages or change stored records.

## Support chat

Open /admin and select Chats to reply to visitors. Check the dashboard during support hours. Replies appear in the visitor’s original browser. No email notifications are sent. The displayed estimate is within 30 minutes during weekdays 4–7 PM Winnipeg time. Human chats and attachments are stored in mavo_chats and mavo_chat_files. The instant assistant uses a local text classifier to choose from prepared answers and cannot read files. Attachments go to human support. JPG, PNG, WebP and PDF are accepted up to 2.5 MB per message. File checks cover type and size only. No malware scan is included. Before a public launch, plan data retention and add appropriate spam and upload controls.

## Pricing and requests

The /buy page submits purchase requests to Messages. No card details, payments or subscriptions are collected. The monthly plan is £99 GBP. Follow up on each request by email.

## City data

City names and time zones are adapted from [GeoNames](https://www.geonames.org/) via geonamescache 3.0.2 under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The directory combines the cities5000 dataset with Canadian and UK entries from cities500, abbreviates regions, removes duplicates and indexes time zones. City queries run in the browser.
