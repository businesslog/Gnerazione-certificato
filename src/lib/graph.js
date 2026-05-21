import 'isomorphic-fetch';
import { ClientSecretCredential } from '@azure/identity';
import { Client } from '@microsoft/microsoft-graph-client';
import { TokenCredentialAuthenticationProvider } from '@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials';

class GraphService {
    constructor() {
        const tenantId = process.env.TENANT_ID;
        const clientId = process.env.CLIENT_ID;
        const clientSecret = process.env.CLIENT_SECRET;
        this.mailboxUserId = process.env.MAILBOX_USER_ID;

        if (tenantId && clientId && clientSecret) {
            const credential = new ClientSecretCredential(tenantId, clientId, clientSecret);
            const authProvider = new TokenCredentialAuthenticationProvider(credential, {
                scopes: ['https://graph.microsoft.com/.default']
            });

            this.client = Client.initWithMiddleware({ authProvider });
        }
    }

    async sendCertificateEmail(toEmail, subject, bodyText, pdfBuffer, pdfName) {
        if (!this.client) {
            console.warn('Microsoft Graph client not initialized. Check env vars.');
            return;
        }

        try {
            const base64Pdf = Buffer.from(pdfBuffer).toString('base64');

            const message = {
                subject: subject,
                body: {
                    contentType: 'Text',
                    content: bodyText
                },
                toRecipients: [
                    {
                        emailAddress: {
                            address: toEmail
                        }
                    }
                ],
                attachments: [
                    {
                        '@odata.type': '#microsoft.graph.fileAttachment',
                        name: pdfName,
                        contentType: 'application/pdf',
                        contentBytes: base64Pdf
                    }
                ]
            };

            await this.client.api(`/users/${this.mailboxUserId}/sendMail`).post({ message });
            console.log(`Email sent successfully to ${toEmail}`);
        } catch (error) {
            console.error(`Error sending email: ${error.message}`);
            throw error;
        }
    }
}

export const graphService = new GraphService();
