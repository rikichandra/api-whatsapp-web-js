const logger = require('../logger');

/**
 * WhatsApp Web now keys some chats by LID. For those, sending to `<phone>@c.us` throws
 * "Lid is missing in chat table" before anything is sent, so look up the LID and retry.
 */
async function sendWithLidFallback(client, to, content, options) {
  try {
    return await client.sendMessage(to, content, options);
  } catch (error) {
    if (!to.endsWith('@c.us') || !/Lid is missing/i.test(error.message)) throw error;

    const [contact] = await client.getContactLidAndPhone([to]);
    if (!contact?.lid) throw error;

    logger.info('retrying send with LID', { to, lid: contact.lid });
    return client.sendMessage(contact.lid, content, options);
  }
}

module.exports = { sendWithLidFallback };
