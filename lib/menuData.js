// The full ordering menu. Prices are in pounds, exactly as on the shop's price list.
// Both the website and the order server use this file, so a customer can never
// change a price: the server works out every total from the numbers below.
//
// Item fields:  id, name, desc, price, groups (choices), images (photos, optional)
// Choice group: id, title, type "single" (pick one) or "multi" (pick several),
//               required, max (multi only), exclusive (an option id that cancels the others)
// Option:       id, label, price (extra cost, optional)

const o = (label, price = 0, id) => ({ id: id || slug(label), label, price });

export function slug(text) {
  return String(text).toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function toPence(pounds) {
  return Math.round(pounds * 100);
}

export function formatPence(pence) {
  return `£${(pence / 100).toFixed(2)}`;
}

/* ---------------- Choice groups ---------------- */

const single = (id, title, options, required = true) => ({ id, title, type: "single", required, options });
const multi = (id, title, options, extra = {}) => ({ id, title, type: "multi", required: false, options, ...extra });

const TOPPINGS = [
  "Salami", "Pepperoni", "Chicken Tikka", "Sausages", "Bacon", "Ham", "Spicy Beef", "Donner Meat",
  "Fresh Mushroom", "Black Olives", "Sweetcorn", "Pineapple", "Fresh Tomatoes", "Jalapeno", "Onions", "Peppers",
];

const salad = multi(
  "salad",
  "Salad",
  [o("All Salad"), o("Lettuce"), o("Onion"), o("Cucumber"), o("No Salad")],
  { exclusive: "no-salad" }
);

const burgerSauce = single("sauce", "Sauce", [
  o("Burger Sauce"), o("Mayo"), o("Garlic Mayo"), o("Ketchup"),
  o("BBQ Sauce"), o("Sweet Chilli Sauce"), o("Hot Chilli Sauce"), o("No Sauce"),
]);

const sauces = multi(
  "sauces",
  "Sauces",
  [
    o("Garlic Mayo"), o("Mayo"), o("Ketchup"), o("Burger Sauce"),
    o("BBQ Sauce"), o("Hot Chilli Sauce"), o("Sweet Chilli Sauce"), o("Mint Yogurt"), o("No Sauce"),
  ],
  { max: 3, exclusive: "no-sauce" }
);

const servedWith3 = single("served-with", "Served with", [o("Naan"), o("Wrap"), o("Chips")]);
const servedWith2 = single("served-with", "Served with", [o("Naan"), o("Chips")]);

const kidsDrink = single("drink", "Drink", [o("Fruit Shoot"), o("Capri Sun")]);

const canDrink = (id = "drink", title = "Can of drink") =>
  single(id, title, [o("Coke"), o("Zero Coke"), o("Pepsi"), o("Fanta"), o("7up"), o("Dr Pepper")]);

const bottleDrink = single("bottle", "1.5ltr bottle of drink", [o("Pepsi"), o("Coke")]);

const pizzaBase = single("base", "Pizza base", [
  o("Classic Base"), o("Tomato Base"), o("BBQ Base"), o("Garlic Base"), o("Hot Chilli Base"),
]);

const pizzaCrust = single("crust", "Crust", [o("Thin Crust"), o("Regular Crust"), o("Stuffed Crust", 4)]);

const extraCheese = multi("extra-cheese", "Extra cheese", [o("Extra Cheese", 3.5)]);

const extraToppings = multi(
  "extra-toppings",
  "Extra toppings (£3.00 each)",
  TOPPINGS.map((t) => o(t, 3))
);

// Same size steps as the shop's price list: 12" is +£2.40 and 16" is +£9.60 on the 10" price.
const pizzaSize = single("size", "Size", [o('10"'), o('12"', 2.4), o('16"', 9.6)]);

const standardPizzaGroups = [pizzaSize, pizzaBase, pizzaCrust, extraCheese, extraToppings];

const pickTopping = (n) =>
  single(`topping-${n}`, `Topping ${n}`, [...TOPPINGS.map((t) => o(t)), o("No Extra Topping", 0, "none")]);

// Names used by the "choose your pizza" lists inside meal deals.
const PIZZA_NAMES = [
  "Margherita Pizza", "Hawaiian Pizza", "Double Pepperoni Pizza", "Donner Pizza", "Tikka Special Pizza",
  "Tandoori Special Pizza", "Al Fungi Pizza", "Sweet Delight Pizza", "Smokey Joe Pizza", "Mexican Hot Pizza",
  "Vegetarian Pizza", "Meaty Feast Pizza", "Double Meaty Feast Pizza", "Chicken Special Pizza",
  "Texas BBQ Chicken Pizza", "Hot Spicy Pizza", "Chicken Feast Pizza", "Double Salami Pizza",
];
const pizzaPick = (id, title) => single(id, title, PIZZA_NAMES.map((n) => o(n)));
const burgerPick = (id, title) =>
  single(id, title, [
    o("1/4lb Beef Burger"), o("1/4lb Cheese Burger"), o("1/4lb Chicken Burger"),
    o("1/4lb Veggie Burger"), o("1/4lb Donner Burger"),
  ]);

/* ---------------- Photos ---------------- */

const M = (name) => `/images/menu/${name}`;
const I = (name) => `/images/${name}`;

/* ---------------- Items ---------------- */

// Ids come from the name, so a saved cart keeps working when the menu order changes.
// Two items with the same name need an explicit id (see the second donner list under Kebabs).
function item(name, price, { desc = "", groups = [], images = [], id } = {}) {
  return { id: id || slug(name), name, desc, price, groups, images };
}

export const categories = [
  {
    title: "Pizzas",
    note: "Freshly made with our secret sauce and Italian mozzarella cheese. Choose your base and crust.",
    items: [
      item("Margherita Pizza", 8.39, { groups: standardPizzaGroups }),
      item("Hawaiian Pizza", 10.79, { desc: "Ham & pineapple", groups: standardPizzaGroups }),
      item("Double Pepperoni Pizza", 10.79, { desc: "Double cheese and double pepperoni", groups: standardPizzaGroups }),
      item("Donner Pizza", 10.79, { desc: "Donner meat and red onions", groups: standardPizzaGroups }),
      item("Tikka Special Pizza", 10.79, { desc: "Chicken tikka, peppers, red onion and sweetcorn", groups: standardPizzaGroups }),
      item("Tandoori Special Pizza", 10.79, { desc: "Tandoori chicken, chicken peppers, mushrooms, and onions", groups: standardPizzaGroups }),
      item("Al Fungi Pizza", 10.79, { desc: "Tomato sauce mozzarella, mushrooms, and black olives", groups: standardPizzaGroups }),
      item("Sweet Delight Pizza", 10.79, { desc: "Ham, sweetcorn, pineapple, mushroom and peppers", groups: standardPizzaGroups }),
      item("Smokey Joe Pizza", 10.79, { desc: "Pepperoni, chicken, mixed pepper, onions and jalapeno", groups: standardPizzaGroups }),
      item("Mexican Hot Pizza", 10.79, { desc: "Spicy beef, jalapenos, peppers and onions", groups: standardPizzaGroups }),
      item("Vegetarian Pizza", 10.79, { desc: "Fresh tomato, mushrooms, black olives, sweetcorn, red onions and peppers", groups: standardPizzaGroups }),
      item("Meaty Feast Pizza", 10.79, { desc: "Salami, pepperoni, ham chicken and spicy beef", groups: standardPizzaGroups }),
      item("Double Meaty Feast Pizza", 10.79, { desc: "Sausage, pepperoni, bacon, ham and salami", groups: standardPizzaGroups }),
      item("Chicken Special Pizza", 10.79, { desc: "Chicken tikka, sweetcorn, mushrooms, & peppers", groups: standardPizzaGroups }),
      item("Texas BBQ Chicken Pizza", 10.79, { desc: "BBQ chicken, pepperoni, peppers and onions", groups: standardPizzaGroups }),
      item("Hot Spicy Pizza", 10.79, { desc: "Pepperoni, beef, ham, jalapeno and onions", groups: standardPizzaGroups }),
      item("Chicken Feast Pizza", 10.79, { desc: "Chicken tikka, onions, peppers", groups: standardPizzaGroups }),
      item("Double Salami Pizza", 10.79, { desc: "Double cheese and double salami", groups: standardPizzaGroups }),
      item("Create Your Own Pizza", 12.0, {
        desc: "Any 4 toppings of your choice",
        groups: [pizzaSize, pizzaBase, pizzaCrust, extraCheese, pickTopping(1), pickTopping(2), pickTopping(3), pickTopping(4), extraToppings],
      }),
      item("Crave Special Pizza", 12.0, { desc: "Chicken tikka, ham, pepperoni and donner meat", groups: standardPizzaGroups }),
      item("Half & Half Pizza", 12.0, {
        desc: "Maximum 3 toppings on each side",
        groups: [
          pizzaSize,
          pizzaBase,
          pizzaCrust,
          extraCheese,
          multi("half-1", "First half toppings (max 3)", TOPPINGS.map((t) => o(t)), { max: 3 }),
          multi("half-2", "Second half toppings (max 3)", TOPPINGS.map((t) => o(t)), { max: 3 }),
        ],
      }),
    ],
  },
  {
    title: "Calzones",
    items: [
      item("Donner Calzone", 11.99, { desc: "Donner meat, mushroom, onion, mozzarella" }),
      item("Meaty Feast Calzone", 11.99, { desc: "Pepperoni, donner, ham and chicken" }),
      item("Barbeque Chicken Calzone", 11.99, { desc: "Ham, onion, chicken, peppers and BBQ sauce" }),
      item("Vegetable Calzone", 11.99, { desc: "Fresh tomato, mix green pepper, mushroom, olives and onion" }),
    ],
  },
  {
    title: "Garlic Breads",
    note: "Choose your size.",
    items: [
      item('10" Garlic Bread With Cheese', 8.39, { id: "garlic-bread-with-cheese-10" }),
      item('12" Garlic Bread With Cheese', 10.79, { id: "garlic-bread-with-cheese-12" }),
      item('16" Garlic Bread With Cheese', 17.99, { id: "garlic-bread-with-cheese-16" }),
      item('10" Garlic Bread With Cheese And Mushroom', 10.79, { id: "garlic-bread-with-cheese-and-mushroom-10" }),
      item('12" Garlic Bread With Cheese And Mushroom', 13.19, { id: "garlic-bread-with-cheese-and-mushroom-12" }),
      item('16" Garlic Bread With Cheese And Mushroom', 20.39, { id: "garlic-bread-with-cheese-and-mushroom-16" }),
    ],
  },
  {
    title: "Burgers",
    note: "Choose your salad and sauce.",
    items: [
      item("1/4lb Beef Burger", 5.39, { groups: [salad, burgerSauce] }),
      item("1/2lb Beef Burger", 7.19, { groups: [salad, burgerSauce] }),
      item("1/4lb Cheese Burger", 6.59, { groups: [salad, burgerSauce] }),
      item("1/2lb Cheese Burger", 7.79, { groups: [salad, burgerSauce] }),
      item("1/4lb Chicken Burger", 6.59, { groups: [salad, burgerSauce] }),
      item("1/2lb Chicken Burger", 7.79, { groups: [salad, burgerSauce] }),
      item("1/4lb Veggie Burger", 5.39, { groups: [salad, burgerSauce] }),
      item("1/2lb Veggie Burger", 7.19, { groups: [salad, burgerSauce] }),
      item("1/4lb Donner Burger", 5.99, { groups: [salad, burgerSauce] }),
      item("1/2lb Donner Burger", 7.19, { groups: [salad, burgerSauce] }),
      item("1/4lb Supreme Fillet Burger", 7.79, { groups: [salad, burgerSauce] }),
      item("1/2lb Supreme Fillet Burger", 10.79, { groups: [salad, burgerSauce] }),
    ],
  },
  {
    title: "Wraps",
    note: "Choose your salad and sauces.",
    items: [
      item("Cheese & Chips Wrap", 8.39, { desc: "Tortilla wrap filled and wrapped with chips and mozzarella cheese", groups: [salad, sauces] }),
      item("Chicken Strip & Chip Wrap", 8.39, { desc: "Thin strips of boneless and skinless chicken breaded and fried wrapped with chips sauces and salad of your choice", groups: [salad, sauces] }),
      item("Lamb Donner Wrap", 8.39, { desc: "Tortilla wrap filled and wrapped with lamb donner, salad and sauces of your choices", groups: [salad, sauces] }),
      item("Chicken Donner Wrap", 8.39, { desc: "Tortilla wrap filled and wrapped with chicken donner, salad and sauces of your choices", groups: [salad, sauces] }),
      item("Chicken Tikka Wrap", 8.39, { desc: "Tortilla wrap filled and wrapped with grilled chicken tikka, salad of your choices", groups: [salad, sauces] }),
      item("Mix Donner Wrap", 10.79, { desc: "Tortilla wrap filled and wrapped with grilled chicken tikka, chicken shish & lamb donner salad of your choice", groups: [salad, sauces] }),
    ],
  },
  {
    title: "Kebabs",
    note: "Served with choice of salad, sauce and bread.",
    items: [
      item("Regular Lamb Donner", 7.19, { desc: "Served with naan or wrap or chips", groups: [servedWith3, salad, sauces] }),
      item("Large Lamb Donner", 8.99, { desc: "Served with naan or wrap or chips", groups: [servedWith3, salad, sauces] }),
      item("Regular Chicken Donner", 8.39, { desc: "Served with naan or wrap or chips", groups: [servedWith3, salad, sauces] }),
      item("Large Chicken Donner", 10.19, { desc: "Served with naan or wrap or chips", groups: [servedWith3, salad, sauces] }),
      item("Regular Chicken Tikka", 8.39, { desc: "Grilled chicken marinated in tikka spices, served with naan or wrap or chips", groups: [servedWith3, salad, sauces] }),
      item("Large Chicken Tikka", 10.19, { desc: "Grilled chicken marinated in tikka spices, served with naan or wrap or chips", groups: [servedWith3, salad, sauces] }),
      item("Regular Mix Kebab", 10.79, { desc: "Lamb donner, chicken tikka and chicken shish served with naan, wrap or chips", groups: [servedWith3, salad, sauces] }),
      item("Large Mix Kebab", 13.19, { desc: "Lamb donner, chicken tikka and chicken shish served with naan, wrap or chips", groups: [servedWith3, salad, sauces] }),
      item("Crave Special", 17.99, { desc: "Served with garlic naan, cheese fries, lamb doner, chicken tikka, 2 pc chicken reshmi with salad and sauce", groups: [salad, sauces] }),
      item("Regular Chicken Reshmi Kebab", 9.59, { desc: "Served with naan or chips", groups: [servedWith2, salad, sauces] }),
      item("Large Chicken Reshmi Kebab", 11.99, { desc: "Served with naan or chips", groups: [servedWith2, salad, sauces] }),
      // The shop's price list shows a second set of donner prices with no description.
      item("Regular Lamb Donner", 9.59, { desc: "fresh lamb donner meat own its own.", groups: [salad, sauces], id: "regular-lamb-donner-b" }),
      item("Large Lamb Donner", 11.99, { desc: "fresh lamb donner meat own its own.", groups: [salad, sauces], id: "large-lamb-donner-b" }),
      item("Regular Chicken Donner", 9.59, { desc: "Fresh and juicy chicken meat owns its own.", groups: [salad, sauces], id: "regular-chicken-donner-b" }),
      item("Large Chicken Donner", 11.99, { desc: "fresh and juicy chicken meat own its own.", groups: [salad, sauces], id: "large-chicken-donner-b" }),
    ],
  },
  {
    title: "Fried Chicken",
    items: [
      item("3pcs Chicken Strips", 3.59),
      item("6pcs Chicken Strips", 6.59),
      item("3pcs Hot & Spicy Wings", 3.59),
      item("6pcs Hot & Spicy Wings", 6.59),
      item("3pcs BBQ Wings", 4.19),
      item("6pcs BBQ Wings", 7.79),
      item("6pcs Chicken Nuggets", 4.19),
      item("12pcs Chicken Nuggets", 7.79),
    ],
  },
  {
    title: "Meal Deals",
    items: [
      item("Deal For 1", 13.19, { desc: 'Any 10" pizza with chips & can drink', groups: [pizzaPick("pizza-1", "Choose your pizza"), canDrink()] }),
      item("Deal For 2", 26.39, { desc: 'Any 2 x 10" pizza with 2 chips & 2 cans drink', groups: [pizzaPick("pizza-1", "First pizza"), pizzaPick("pizza-2", "Second pizza"), canDrink("drink-1", "First can of drink"), canDrink("drink-2", "Second can of drink")] }),
      item("Burger Box For 1", 8.99, { desc: "Any 1/4lb burger with chips & can of drink", groups: [burgerPick("burger-1", "Choose your burger"), salad, burgerSauce, canDrink()] }),
      item("Burger Box For 2", 16.79, { desc: "Any 2 x 1/4 burger with 2 x chips & 2 x can drinks", groups: [burgerPick("burger-1", "First burger"), burgerPick("burger-2", "Second burger"), salad, burgerSauce, canDrink("drink-1", "First can of drink"), canDrink("drink-2", "Second can of drink")] }),
      item("Pizza & Burger Box", 21.59, { desc: 'Any 10" pizza, 1 x burger with 2 x chips & 2x can drinks', groups: [pizzaPick("pizza-1", "Choose your pizza"), burgerPick("burger-1", "Choose your burger"), salad, burgerSauce, canDrink("drink-1", "First can of drink"), canDrink("drink-2", "Second can of drink")] }),
      item("Spicy Mix Box", 13.19, { desc: "4pcs spicy chicken wings, 4 pcs chilli cheese nuggets potato wedges & can drink", groups: [canDrink()] }),
      item("Boneless Box", 13.19, { desc: "4pcs chicken strips, 10pcs chicken popcorn 6pcs chicken nuggets & a can of drink", groups: [canDrink()] }),
      item("Family Meal", 31.19, { desc: '16" pizza, 1x large cheese fries, 6pcs wings & 1.5ltr bottle of drink', groups: [pizzaPick("pizza-1", "Choose your pizza"), single("wings", "Wings", [o("Hot & Spicy"), o("BBQ")]), bottleDrink] }),
      item("Burger Lover", 33.59, { desc: "Any 4x Quarter Pounder Burger, 4x Small Fries & 1.5l Bottle Of Drink", groups: [burgerPick("burger-1", "Burger 1"), burgerPick("burger-2", "Burger 2"), burgerPick("burger-3", "Burger 3"), burgerPick("burger-4", "Burger 4"), salad, burgerSauce, bottleDrink] }),
      item("Donner Kebab Deal", 10.79, { desc: "Choice Of Chicken Donner Or Lamb Donner Served With Naan, Wrap Or Chips & Can Of Drink", groups: [single("donner", "Choose your donner", [o("Chicken Donner"), o("Lamb Donner")]), servedWith3, salad, sauces, canDrink()] }),
      item('2 X 10" Pizzas', 19.19, { groups: [pizzaPick("pizza-1", "First pizza"), pizzaPick("pizza-2", "Second pizza")] }),
      item('2 X 12" Pizzas', 23.99, { groups: [pizzaPick("pizza-1", "First pizza"), pizzaPick("pizza-2", "Second pizza")] }),
      item('2 X 16" Pizzas', 37.19, { groups: [pizzaPick("pizza-1", "First pizza"), pizzaPick("pizza-2", "Second pizza")] }),
    ],
  },
  {
    title: "Kids Menu",
    note: "Served with regular fries, lollipop and drink, fruit shoot or capri sun.",
    items: [
      item("Kids Pizza Meal Deal", 10.79, { desc: '10" Margherita Pizza With Fries & Drink', groups: [kidsDrink] }),
      item("Kids 1/4 Cheese Burger", 8.99, { desc: "Cheese Burger With Chips And Drink", groups: [kidsDrink] }),
      item("Kebab & Chips Meal Deal", 8.99, { desc: "Lamb Donner With Chips And A Drink", groups: [single("meal", "Your meal", [o("Lamb Donner, Regular Fries, Lollipop")]), kidsDrink] }),
      item("Kids Nuggets Meal Deal", 8.99, { desc: "7 Chicken Nuggets With Chips And A Drink", groups: [kidsDrink] }),
    ],
  },
  {
    title: "Sides",
    items: [
      item("Regular Fries", 2.39),
      item("Large Fries", 3.59),
      item("Regular Cheese Fries", 4.19),
      item("Large Cheese Fries", 5.99),
      item("Regular Curly Fries", 4.19),
      item("Large Curly Fries", 6.59),
      item("Regular Potato Wedges", 4.19),
      item("Large Potato Wedges", 6.59),
      item("8pcs Regular Onion Rings", 3.59),
      item("16pcs Large Onion Rings", 4.79),
      item("15pcs Regular Popcorn Chicken", 4.79),
      item("30pcs Large Popcorn Chicken", 7.19),
      item("5pcs Regular Mozzarella Sticks", 4.19),
      item("10pcs Large Mozzarella Sticks", 6.59),
      item("5pcs Regular Jalapeno Cheese Bites", 4.19),
      item("10pcs Large Jalapeno Cheese Bites", 6.59),
      item("5pcs Regular Chilli Cheese Nuggets", 4.19),
      item("10pcs Large Chilli Cheese Nuggets", 6.59),
    ],
  },
  {
    title: "Dips",
    items: [
      item("Garlic Mayo Dip", 0.95),
      item("Ketchup Dip", 0.95),
      item("Mayo Dip", 0.95),
      item("Burger Dip", 0.95),
      item("BBQ Dip", 0.95),
      item("Hot Chilli Dip", 0.95),
      item("Sweet Chilli Dip", 0.95),
      item("Mint Yogurt Dip", 0.95),
    ],
  },
  {
    title: "Desserts",
    items: [
      item("Chocolate Fudge Cake", 4.19, { desc: "Cakes Are Served 1 Per Slice" }),
      item("Strawberry Cheesecake", 4.19, { desc: "Cakes Are Served 1 Per Slice" }),
      item("465ml Ben And Jerry Cookie Dough Ice Cream", 7.79),
      item("465ml Ben And Jerry Chocolate Fudge Brownie Ice Cream", 7.79),
    ],
  },
  {
    title: "Drinks",
    items: [
      item("330ml Coke Can", 1.79),
      item("330ml Zero Coke Can", 1.79),
      item("330ml Pepsi Can", 1.79),
      item("330ml Fanta Can", 1.79),
      item("330ml 7up Can", 1.79),
      item("330ml Dr Pepper Can", 1.79),
      item("1.5ltr Pepsi Bottle", 4.19),
      item("1.5ltr Coke Bottle", 4.19),
    ],
  },
];

// Menu photos: transparent cutouts made ONLY from the product photos the shop
// supplied (the Drive "Websites" folder), one per item, matched to that item's
// own dish. An item with no entry here shows no photo at all — the menu never
// reuses another dish's picture — and the item popup shows this single cutout
// only (no with-background gallery photo).
const MENU_PHOTOS = {
  "margherita-pizza": "/images/drive/margherita-pizza.webp",
  "hawaiian-pizza": "/images/drive/hawaiian-pizza.webp",
  "double-pepperoni-pizza": "/images/drive/double-pepperoni-pizza.webp",
  "donner-pizza": "/images/drive/donner-pizza.webp",
  "vegetarian-pizza": "/images/drive/vegetarian-pizza.webp",
  // Round 6: Garlic Breads are one item per size, exactly like the original
  // site's section panel (no size selector). The Cheese dish has a single
  // photo, used for its three sizes; the Cheese And Mushroom dish has a
  // distinct user photo per size (12" and 16" cut here with rembg).
  "garlic-bread-with-cheese-10": "/images/drive/garlic-bread-with-cheese.webp",
  "garlic-bread-with-cheese-12": "/images/drive/garlic-bread-with-cheese.webp",
  "garlic-bread-with-cheese-16": "/images/drive/garlic-bread-with-cheese.webp",
  "garlic-bread-with-cheese-and-mushroom-10": "/images/drive/garlic-bread-with-cheese-and-mushroom-10.webp",
  "garlic-bread-with-cheese-and-mushroom-12": "/images/drive/garlic-bread-with-cheese-and-mushroom-12.webp",
  "garlic-bread-with-cheese-and-mushroom-16": "/images/drive/garlic-bread-with-cheese-and-mushroom-16.webp",
  "1-2lb-cheese-burger": "/images/drive/1-2lb-cheese-burger.webp",
  "chicken-tikka-wrap": "/images/drive/chicken-tikka-wrap.webp",
  "chicken-donner-wrap": "/images/drive/chicken-donner-wrap.webp",
  "lamb-donner-wrap": "/images/drive/lamb-donner-wrap.webp",
  "regular-mix-kebab": "/images/drive/regular-mix-kebab.webp",
  "large-fries": "/images/drive/large-fries.webp",
  "regular-curly-fries": "/images/drive/regular-curly-fries.webp",
  "regular-potato-wedges": "/images/drive/regular-potato-wedges.webp",
  "large-potato-wedges": "/images/drive/large-potato-wedges.webp",
  "garlic-mayo-dip": "/images/drive/garlic-mayo-dip.webp",
  "mayo-dip": "/images/drive/mayo-dip.webp",
  "bbq-dip": "/images/drive/bbq-dip.webp",
  "ketchup-dip": "/images/drive/ketchup-dip.webp",
  "chocolate-fudge-cake": "/images/drive/chocolate-fudge-cake.webp",
  "330ml-coke-can": "/images/drive/330ml-coke-can.webp",
  "330ml-pepsi-can": "/images/drive/330ml-pepsi-can.webp",
  "330ml-fanta-can": "/images/drive/330ml-fanta-can.webp",
  "330ml-7up-can": "/images/drive/330ml-7up-can.webp",
  "330ml-dr-pepper-can": "/images/drive/330ml-dr-pepper-can.webp",
  "1-5ltr-pepsi-bottle": "/images/drive/1-5ltr-pepsi-bottle.webp",
  "1-5ltr-coke-bottle": "/images/drive/1-5ltr-coke-bottle.webp",
  // Round 3 (user's second image upload): same strict rule — each photo is
  // used only on the item it depicts; the user's own transparent PNG where
  // one existed, otherwise a cutout made here from the supplied photo.
  "smokey-joe-pizza": "/images/drive/smokey-joe-pizza.webp",
  "sweet-delight-pizza": "/images/drive/sweet-delight-pizza.webp",
  "mexican-hot-pizza": "/images/drive/mexican-hot-pizza.webp",
  "double-meaty-feast-pizza": "/images/drive/double-meaty-feast-pizza.webp",
  "tandoori-special-pizza": "/images/drive/tandoori-special-pizza.webp",
  "texas-bbq-chicken-pizza": "/images/drive/texas-bbq-chicken-pizza.webp",
  "hot-spicy-pizza": "/images/drive/hot-spicy-pizza.webp",
  "chicken-feast-pizza": "/images/drive/chicken-feast-pizza.webp",
  "double-salami-pizza": "/images/drive/double-salami-pizza.webp",
  "half-and-half-pizza": "/images/drive/half-and-half-pizza.webp",
  "donner-calzone": "/images/drive/donner-calzone.webp",
  "meaty-feast-calzone": "/images/drive/meaty-feast-calzone.webp",
  "barbeque-chicken-calzone": "/images/drive/barbeque-chicken-calzone.webp",
  "vegetable-calzone": "/images/drive/vegetable-calzone.webp",
  "1-2lb-beef-burger": "/images/drive/1-2lb-beef-burger.webp",
  "1-2lb-chicken-burger": "/images/drive/1-2lb-chicken-burger.webp",
  "1-4lb-veggie-burger": "/images/drive/1-4lb-veggie-burger.webp",
  "1-2lb-veggie-burger": "/images/drive/1-2lb-veggie-burger.webp",
  "1-4lb-donner-burger": "/images/drive/1-4lb-donner-burger.webp",
  "1-2lb-donner-burger": "/images/drive/1-2lb-donner-burger.webp",
  "1-4lb-supreme-fillet-burger": "/images/drive/1-4lb-supreme-fillet-burger.webp",
  "1-2lb-supreme-fillet-burger": "/images/drive/1-2lb-supreme-fillet-burger.webp",
  "cheese-and-chips-wrap": "/images/drive/cheese-and-chips-wrap.webp",
  "chicken-strip-and-chip-wrap": "/images/drive/chicken-strip-and-chip-wrap.webp",
  "regular-lamb-donner": "/images/drive/regular-lamb-donner.webp",
  "large-lamb-donner": "/images/drive/large-lamb-donner.webp",
  "regular-chicken-donner": "/images/drive/regular-chicken-donner.webp",
  "large-chicken-donner": "/images/drive/large-chicken-donner.webp",
  "regular-chicken-tikka": "/images/drive/regular-chicken-tikka.webp",
  "large-mix-kebab": "/images/drive/large-mix-kebab.webp",
  "regular-chicken-reshmi-kebab": "/images/drive/regular-chicken-reshmi-kebab.webp",
  "large-chicken-reshmi-kebab": "/images/drive/large-chicken-reshmi-kebab.webp",
  "6pcs-chicken-strips": "/images/drive/6pcs-chicken-strips.webp",
  "6pcs-hot-and-spicy-wings": "/images/drive/6pcs-hot-and-spicy-wings.webp",
  "6pcs-bbq-wings": "/images/drive/6pcs-bbq-wings.webp",
  "12pcs-chicken-nuggets": "/images/drive/12pcs-chicken-nuggets.webp",
  "kids-pizza-meal-deal": "/images/drive/kids-pizza-meal-deal.webp",
  "kids-1-4-cheese-burger": "/images/drive/kids-1-4-cheese-burger.webp",
  "kebab-and-chips-meal-deal": "/images/drive/kebab-and-chips-meal-deal.webp",
  "kids-nuggets-meal-deal": "/images/drive/kids-nuggets-meal-deal.webp",
  // Round 4 (user's third upload — sides, dips, zero coke): same strict rule.
  // JPG+PNG pair -> only the true cutout; white-bg photos cut here with rembg.
  // (Large Cheese Fries: neither twin was a real cutout and rembg could not
  // segment the full-frame tray photo, so the tray itself was masked by hand.)
  "large-cheese-fries": "/images/drive/large-cheese-fries.webp",
  "8pcs-regular-onion-rings": "/images/drive/8pcs-regular-onion-rings.webp",
  "16pcs-large-onion-rings": "/images/drive/16pcs-large-onion-rings.webp",
  "15pcs-regular-popcorn-chicken": "/images/drive/15pcs-regular-popcorn-chicken.webp",
  "30pcs-large-popcorn-chicken": "/images/drive/30pcs-large-popcorn-chicken.webp",
  "10pcs-large-mozzarella-sticks": "/images/drive/10pcs-large-mozzarella-sticks.webp",
  "10pcs-large-jalapeno-cheese-bites": "/images/drive/10pcs-large-jalapeno-cheese-bites.webp",
  "5pcs-regular-chilli-cheese-nuggets": "/images/drive/5pcs-regular-chilli-cheese-nuggets.webp",
  "10pcs-large-chilli-cheese-nuggets": "/images/drive/10pcs-large-chilli-cheese-nuggets.webp",
  "burger-dip": "/images/drive/burger-dip.webp",
  "sweet-chilli-dip": "/images/drive/sweet-chilli-dip.webp",
  "mint-yogurt-dip": "/images/drive/mint-yogurt-dip.webp",
  "330ml-zero-coke-can": "/images/drive/330ml-zero-coke-can.webp",
  // Round 4 (Crave Special): the user asked us to create these ourselves —
  // AI-generated photorealistic dishes matched to each item's description,
  // background-removed into cutouts like the rest.
  "crave-special-pizza": "/images/drive/crave-special-pizza.webp",
  "crave-special": "/images/drive/crave-special.webp",
  // Round 5: the still-blank items filled from the ORIGINAL project's own
  // dish photos (its own menuData mapping, first photo per item), each
  // background-removed — an item only ever gets its own photo.
  "tikka-special-pizza": "/images/drive/tikka-special-pizza.webp",
  "al-fungi-pizza": "/images/drive/al-fungi-pizza.webp",
  "meaty-feast-pizza": "/images/drive/meaty-feast-pizza.webp",
  "chicken-special-pizza": "/images/drive/chicken-special-pizza.webp",
  "create-your-own-pizza": "/images/drive/create-your-own-pizza.webp",
  "1-4lb-beef-burger": "/images/drive/1-4lb-beef-burger.webp",
  "1-4lb-cheese-burger": "/images/drive/1-4lb-cheese-burger.webp",
  "1-4lb-chicken-burger": "/images/drive/1-4lb-chicken-burger.webp",
  "3pcs-chicken-strips": "/images/drive/3pcs-chicken-strips.webp",
  "3pcs-hot-and-spicy-wings": "/images/drive/3pcs-hot-and-spicy-wings.webp",
  "3pcs-bbq-wings": "/images/drive/3pcs-bbq-wings.webp",
  "6pcs-chicken-nuggets": "/images/drive/6pcs-chicken-nuggets.webp",
  "regular-fries": "/images/drive/regular-fries.webp",
  "regular-cheese-fries": "/images/drive/regular-cheese-fries.webp",
  "5pcs-regular-mozzarella-sticks": "/images/drive/5pcs-regular-mozzarella-sticks.webp",
  "5pcs-regular-jalapeno-cheese-bites": "/images/drive/5pcs-regular-jalapeno-cheese-bites.webp",
  "hot-chilli-dip": "/images/drive/hot-chilli-dip.webp",
  "strawberry-cheesecake": "/images/drive/strawberry-cheesecake.webp",
  "465ml-ben-and-jerry-cookie-dough-ice-cream": "/images/drive/465ml-ben-and-jerry-cookie-dough-ice-cream.webp",
  "465ml-ben-and-jerry-chocolate-fudge-brownie-ice-cream": "/images/drive/465ml-ben-and-jerry-chocolate-fudge-brownie-ice-cream.webp",
  // Round 4 (Meal Deals): one composite per deal, assembled ONLY from the
  // existing cutouts of the components that deal contains (see its desc).
  "deal-for-1": "/images/drive/deal-for-1.webp",
  "deal-for-2": "/images/drive/deal-for-2.webp",
  "burger-box-for-1": "/images/drive/burger-box-for-1.webp",
  "burger-box-for-2": "/images/drive/burger-box-for-2.webp",
  "pizza-and-burger-box": "/images/drive/pizza-and-burger-box.webp",
  "spicy-mix-box": "/images/drive/spicy-mix-box.webp",
  "boneless-box": "/images/drive/boneless-box.webp",
  "family-meal": "/images/drive/family-meal.webp",
  "burger-lover": "/images/drive/burger-lover.webp",
  "donner-kebab-deal": "/images/drive/donner-kebab-deal.webp",
  "2-x-10-pizzas": "/images/drive/2-x-10-pizzas.webp",
  "2-x-12-pizzas": "/images/drive/2-x-12-pizzas.webp",
  "2-x-16-pizzas": "/images/drive/2-x-16-pizzas.webp",
  // Round 7 (final — every item now has a picture):
  // - The user's last three uploads, genuine transparent cutouts as supplied.
  "mix-donner-wrap": "/images/drive/mix-donner-wrap.webp",
  "large-chicken-tikka": "/images/drive/large-chicken-tikka.webp",
  "large-curly-fries": "/images/drive/large-curly-fries.webp",
  // - The second donner price list ("meat on its own", the -b items) gets
  //   the Drive photos whose names end in "kebab", as the user directed:
  //   regular/large lamb donner kebab and regular/large chicken donner
  //   kebab (for large chicken donner, the cleaner "(1)" photo). The first
  //   donner set keeps distinct photos of its own (see round 7 note in
  //   make_round7_cutouts.py): its items' original-project photos, except
  //   Large Chicken Donner, which uses the other large chicken donner
  //   kebab photo.
  "regular-lamb-donner-b": "/images/drive/regular-lamb-donner-b.webp",
  "large-lamb-donner-b": "/images/drive/large-lamb-donner-b.webp",
  "regular-chicken-donner-b": "/images/drive/regular-chicken-donner-b.webp",
  "large-chicken-donner-b": "/images/drive/large-chicken-donner-b.webp",
};

for (const category of categories) {
  for (const entry of category.items) {
    const photo = MENU_PHOTOS[entry.id];
    entry.images = photo ? [photo] : [];
  }
}

// "Recommended for you" strip at the top of the menu page (item ids from the lists above).
export const recommendedIds = ["regular-lamb-donner", "large-fries", "large-mix-kebab", "regular-mix-kebab", "regular-cheese-fries"];

const seen = new Set();
for (const category of categories) {
  for (const entry of category.items) {
    if (seen.has(entry.id)) throw new Error(`Duplicate menu item id: ${entry.id}`);
    seen.add(entry.id);
  }
}

export const allItems = categories.flatMap((category) => category.items.map((it) => ({ ...it, category: category.title })));

export function findItem(id) {
  return allItems.find((it) => it.id === id);
}

// Food photos that are not shown on a specific menu item. They appear on the Gallery page,
// so every photo in the project is used somewhere.
export const galleryFoodPhotos = [
  { src: I("calzone.webp"), alt: "Calzone" },
  { src: M("seekh-kebab-1.webp"), alt: "Seekh kebab with salad and naan" },
  { src: M("seekh-kebab-2.webp"), alt: "Seekh kebab wrap" },
  { src: M("peri-peri-chicken-1.webp"), alt: "Grilled chicken with chips and salad" },
  { src: M("salad-1.webp"), alt: "Fresh salad" },
  { src: M("brown-sauce.webp"), alt: "Brown sauce dip" },
  { src: M("chicken-shish-kebab-1.webp"), alt: "Chicken shish kebab" },
  { src: M("7up-zero.webp"), alt: "7up Zero can" },
  { src: M("diet-coke.webp"), alt: "Diet Coke can" },
  { src: M("pepsi-max-cherry.webp"), alt: "Pepsi Max Cherry can" },
  { src: M("fruit-shoot.webp"), alt: "Fruit Shoot" },
  { src: I("water.webp"), alt: "Bottled water" },
  { src: I("drinks-fridge.webp"), alt: "Our drinks fridge" },
];
