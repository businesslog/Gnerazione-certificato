require('isomorphic-fetch');
const { ClientSecretCredential } = require('@azure/identity');
const { Client } = require('@microsoft/microsoft-graph-client');
const { TokenCredentialAuthenticationProvider } = require('@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials');
const fs = require('fs');
const path = require('path');
const logger = require('./logger');
const db = require('./db');

class GraphService {
    constructor() {
        const tenantId = process.env.TENANT_ID;
        const clientId = process.env.CLIENT_ID;
        const clientSecret = process.env.CLIENT_SECRET;
        this.mailboxUserId = process.env.MAILBOX_USER_ID; // The email address of the mailbox to monitor

        if (!tenantId || !clientId || !clientSecret || !this.mailboxUserId) {
            logger.warn('Missing Microsoft Graph credentials in .env file.');
        } else {
            const credential = new ClientSecretCredential(tenantId, clientId, clientSecret);
            const authProvider = new TokenCredentialAuthenticationProvider(credential, {
                scopes: ['https://graph.microsoft.com/.default']
            });

            this.client = Client.initWithMiddleware({
                authProvider: authProvider
            });
        }
    }

    async testConnection() {
        if (!this.client) return { status: 'error', message: 'Client not initialized (check .env)' };
        try {
            // Using /organization as a reliable check for Application Permissions
            await this.client.api('/organization').get();
            return { status: 'ok', message: 'Connesso a Microsoft Graph' };
        } catch (error) {
            return { status: 'error', message: error.message };
        }
    }

    async getUnprocessedEmails() {
        if (!this.client) return [];
        try {
            // Fetch messages from specific senders
            const senders = ["noreply@quizresults.eu", "software.enterprise.demo@gmail.com"];
            const senderFilter = senders.map(s => `from/emailAddress/address eq '${s}'`).join(' or ');
            
            const response = await this.client
                .api(`/users/${this.mailboxUserId}/messages`)
                .filter(`isRead eq false and (${senderFilter})`)
                .search('"[Passed]" OR "Superato"')
                .select('id,subject,bodyPreview,body,from,receivedDateTime')
                .top(20)
                .get();
            
            return response.value || [];
        } catch (error) {
            logger.error(`Error fetching emails: ${error.message}`);
            return [];
        }
    }

    async sendCertificate(toEmail, subject, bodyText, pdfPath, pdfName) {
        if (!this.client) return;
        try {
            const pdfBuffer = fs.readFileSync(pdfPath);
            const base64Pdf = pdfBuffer.toString('base64');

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
            logger.info(`Email sent successfully to ${toEmail}`);
        } catch (error) {
            logger.error(`Error sending email to ${toEmail}: ${error.message}`);
            throw error;
        }
    }

    async moveMessageToProcessed(messageId) {
        if (!this.client) return;
        try {
            // Find the "Processed" folder
            const foldersResponse = await this.client.api(`/users/${this.mailboxUserId}/mailFolders`).get();
            let processedFolder = foldersResponse.value.find(f => f.displayName === 'Processed');

            if (!processedFolder) {
                // Create folder if it doesn't exist
                const newFolder = await this.client.api(`/users/${this.mailboxUserId}/mailFolders`).post({
                    displayName: 'Processed'
                });
                processedFolder = newFolder;
            }

            await this.client.api(`/users/${this.mailboxUserId}/messages/${messageId}/move`).post({
                destinationId: processedFolder.id
            });
            logger.info(`Moved message ${messageId} to Processed folder.`);
            db.addProcessedId(messageId);
        } catch (error) {
            logger.error(`Error moving message ${messageId}: ${error.message}`);
        }
    }
}

module.exports = new GraphService();
