export const generateWhatsAppClickToChat = (enquiry, businessWhatsAppNumber) => {
  const cleanNumber = (businessWhatsAppNumber || '919826012345').replace(/[^0-9]/g, '');

  const textLines = [
    '*NEW CONSTRUCTION MATERIAL ENQUIRY*',
    `*Ref ID:* #${enquiry._id.toString().slice(-6).toUpperCase()}`,
    `*Customer Name:* ${enquiry.customerName}`,
    `*Material:* ${enquiry.material || 'General Material'}`,
    `*Brand Preference:* ${enquiry.brand || 'Any reputed brand'}`,
    `*Quantity:* ${enquiry.quantity} ${enquiry.unit || 'Units'}`,
    `*Required Date:* ${enquiry.requiredDate ? new Date(enquiry.requiredDate).toLocaleDateString('en-IN') : 'Immediate / Flexible'}`,
    `*Delivery Location:* ${enquiry.deliveryLocation}`,
    `*Contact Number:* ${enquiry.contactNumber}`,
    enquiry.notes ? `*Additional Notes:* ${enquiry.notes}` : null,
    '',
    '_Please confirm quotation and dispatch availability for Indore / regional delivery._'
  ].filter(line => line !== null);

  const message = textLines.join('\n');
  const encodedMessage = encodeURIComponent(message);

  return {
    url: `https://wa.me/${cleanNumber}?text=${encodedMessage}`,
    formattedMessage: message
  };
};