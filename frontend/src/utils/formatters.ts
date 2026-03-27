/**
 * Formatea un número como moneda (ARS por defecto para el sistema de préstamos)
 * con separador de miles/millones por punto y decimales por coma.
 */
export const formatCurrency = (amount: number | string | null | undefined): string => {
  if (amount === null || amount === undefined || amount === '') return '$ 0,00';
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return '$ 0,00';
  
  // Usamos es-AR que cumple con la convención solicitada:
  // Miles/Millones: .
  // Decimales: ,
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};

/**
 * Formatea un número con separador de miles/millones por punto y decimales por coma.
 */
export const formatNumber = (amount: number | string | null | undefined, decimals: number = 2): string => {
  if (amount === null || amount === undefined || amount === '') return `0${decimals > 0 ? ',' + '0'.repeat(decimals) : ''}`;
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return `0${decimals > 0 ? ',' + '0'.repeat(decimals) : ''}`;

  return new Intl.NumberFormat('es-AR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
};
