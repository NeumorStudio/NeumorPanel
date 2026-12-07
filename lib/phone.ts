const digits = (phone: string) => phone.replace(/\D/g, "");

/** Con prefijo de país ("+34…"); un número de nueve cifras se da por español. */
const international = (phone: string) => {
  const d = digits(phone).replace(/^00/, "");
  return d.length === 9 ? `34${d}` : d;
};

export const isPhone = (phone: string) => {
  const n = digits(phone).length;
  return /^[+\d][\d\s().-]*$/.test(phone) && n >= 9 && n <= 15;
};

export const telHref = (phone: string) => `tel:+${international(phone)}`;
export const whatsappHref = (phone: string) => `https://wa.me/${international(phone)}`;
