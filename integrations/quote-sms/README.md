# CleanFlow quote alerts

This private Google Apps Script checks the CleanFlow Gmail account about once a minute. When a new Formspree email arrives for a homepage quote, a dryer vent cleaning request or a seamless gutter installation estimate, Twilio sends one short text to the owner's mobile. The customer details stay in the original email. The script works independently of GitHub and Vercel once installed.

On the 30-day trial your phone receives Twilio's preset internal alert. With an upgraded account and approved sender, it receives:

> CleanFlow: New website quote request. Check the CleanFlow inbox for details.

## Try it before paying for Twilio

1. Sign in to the Google account that receives the quotes. Create a **private** [Apps Script project](https://script.google.com/home/projects/create) called **CleanFlow quote alerts**.
2. In the editor, replace the sample in **Code.gs** with [Code.gs](./Code.gs). In **Project Settings**, enable **Show “appsscript.json” manifest file in editor**. Open that file in the editor and replace its contents with [appsscript.json](./appsscript.json). Save both files. The manifest enables the Gmail service with read-only access. If you attached your own Google Cloud project, enable the Gmail API there as well.
3. Select **previewQuoteAlerts** and click **Run**. Authorize the script in the CleanFlow account. The execution log shows how many recent quote emails in a sample of up to 10 matched, plus the text you would receive. This preview works without Twilio credentials and sends zero messages. If you expect matches and see zero, check the Google account, sender and subject before activating.
4. On the 30-day trial, open **Try it out → Communications → Send an SMS** in Twilio. Check that your own U.S. mobile is a verified recipient. You can send yourself a preset test there. The integration below uses the supported `sms_internal_alerts` template and Twilio's trial sender. [Twilio trial instructions](https://www.twilio.com/docs/usage/trials/try-out-sms)

## Turn on live alerts

Rotate any Auth Token shared in chat. In the Twilio Console, open **API keys & tokens → Auth Tokens → Request a secondary token**. Update any existing applications that use the old token, then **Promote to Primary**. Treat the replacement like a password. [Twilio rotation instructions](https://help.twilio.com/articles/223136027-Auth-Tokens-and-How-to-Change-Them)

In your private Apps Script project, open **Project Settings → Script Properties** and save these values. Anyone with edit access to this project can access the credentials.

| Property | Value |
| --- | --- |
| `TWILIO_ACCOUNT_SID` | Your Twilio account identifier, starting with AC |
| `TWILIO_AUTH_TOKEN` | Your fresh Twilio Auth Token |
| `ALERT_TO_NUMBER` | Your own verified mobile number |
| `TWILIO_FROM_NUMBER` | Omit this property on the trial. After upgrading, set it to your approved SMS-capable Twilio sender to enable the custom message. |

Enter phone numbers in international format, starting with `+1` for U.S. numbers. Run **startQuoteAlerts** once when ready. Google installs a timer and starts with emails arriving from that point forward. Trial sends use your trial units. Confirm the first real alert in your phone's Messages app. **Twilio Console → Messaging Logs** shows the provider's delivery status.

## Stop or troubleshoot

- Run **stopQuoteAlerts** to remove the timer. Starting again skips the time when it was stopped.
- **Apps Script → Executions** shows polling failures. A Twilio rate limit is retried on a later check. A definite account or sender rejection pauses the alerts. Fix the private settings and run **startQuoteAlerts** to resume from the existing checkpoint.
- If the connection drops during a send, the script keeps a receipt and suppresses an automatic second attempt. Use the execution time to check Twilio's Messaging Logs. The quote email stays in Gmail even if SMS delivery fails.
- Eligibility uses the exact subjects **New CleanFlow Quote Request**, **New Dryer Vent Cleaning Request** and **New Seamless Gutter Estimate Request**, the Formspree sender, and Gmail's authentication checks. CleanFlow Checkup uses a separate subject. Read and archived quotes are eligible. Spam, drafts, sent mail, and trash are excluded.
