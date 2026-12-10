export const ITEM_CATEGORIES = [
  {
    name: 'Cards',
    subcategories: ['College ID Card', 'ATM Card', "Driver's License", 'Aadhar Card', 'Any other item'],
  },
  {
    name: 'Electronic Devices',
    subcategories: ['Mobile Phone', 'Laptop', 'Smart Watch', 'Charger', 'Any other item'],
  },
  {
    name: 'Books',
    subcategories: ['Notebook', 'Book', 'Novel', 'Any other item'],
  },
  {
    name: 'Others',
    subcategories: ['Bottle', 'Wallet', 'Bag', 'Any other item'],
  },
];

export const OTHER_SUBCATEGORY = 'Any other item';

export function getSubcategoriesForCategory(categoryName) {
  const match = ITEM_CATEGORIES.find((c) => c.name === categoryName);
  return match ? match.subcategories : [];
}

export function resolveItemImageUrl(itemImage, folder, apiBaseUrl, fallbackImage = '') {
  if (!itemImage) return fallbackImage;
  if (itemImage.startsWith('http://') || itemImage.startsWith('https://')) {
    return itemImage;
  }
  return `${apiBaseUrl}/${folder}/${itemImage}`;
}
