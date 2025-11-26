package ar.uba.fi.ingsoft1.product_example;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import ar.uba.fi.ingsoft1.product_example.category.service.CategoryService;
import ar.uba.fi.ingsoft1.product_example.ingredient.service.IngredientService;
import ar.uba.fi.ingsoft1.product_example.products.service.ProductService;
import ar.uba.fi.ingsoft1.product_example.promotions.CombiningMode;
import ar.uba.fi.ingsoft1.product_example.promotions.PromotionUpsertDTO;
import ar.uba.fi.ingsoft1.product_example.combos.service.ComboService;
import ar.uba.fi.ingsoft1.product_example.config.security.JwtUserDetails;
import ar.uba.fi.ingsoft1.product_example.category.DTO.CategoryCreateDTO;
import ar.uba.fi.ingsoft1.product_example.category.DTO.CategoryDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientCreateDTO;
import ar.uba.fi.ingsoft1.product_example.ingredient.DTO.IngredientDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductCreateDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductDTO;
import ar.uba.fi.ingsoft1.product_example.products.DTO.ProductIngredientCreateRequestDTO;
import ar.uba.fi.ingsoft1.product_example.products.domain.Product;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.ComboCreateDTO;
import ar.uba.fi.ingsoft1.product_example.combos.DTO.ComboProductCreateRequestDTO;

import java.net.URL;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import ar.uba.fi.ingsoft1.product_example.promotions.PromotionCrudService;
import ar.uba.fi.ingsoft1.product_example.promotions.PromotionUpsertDTO;
import ar.uba.fi.ingsoft1.product_example.user.User;
import ar.uba.fi.ingsoft1.product_example.promotions.Expr.*;
import ar.uba.fi.ingsoft1.product_example.promotions.Action.*;
import ar.uba.fi.ingsoft1.product_example.promotions.model.CategoryKey;
import ar.uba.fi.ingsoft1.product_example.promotions.ItemSelector;
import ar.uba.fi.ingsoft1.product_example.user.UserService;
import ar.uba.fi.ingsoft1.product_example.user.DTO.UserCreateDTO;
import jakarta.validation.constraints.Size;
import ar.uba.fi.ingsoft1.product_example.orders.dto.OrderRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.service.OrderService;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemRequestDTO;
import ar.uba.fi.ingsoft1.product_example.orders.order_item.OrderItemType;
import ar.uba.fi.ingsoft1.product_example.orders.PaymentMethod;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Set;

@Configuration
public class Seeder {

    private static final String URL_IMG_CLASSIC_HAMBURGER = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764129445990-classicBurguer.jpg";
    private static final String URL_IMG_PEPPERONI_PIZZA = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764187880353-pepperoni_pizza.jpg";
    private static final String URL_IMG_CHEESE_PIZZA = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764188009387-cheese_pizza.jpg";
    private static final String URL_IMG_FRIES = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764121020061-papas_fritas.jpg";
    private static final String URL_IMG_COKE = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764120947166-cocucha.jpeg";
    private static final String URL_IMG_COMBO_CLASSIC = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764121045158-istockphoto-495204032-612x612.jpg";

    private static final String URL_VEGAN_BURGER = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764129269331-vegan_burger.jpeg";
    private static final String URL_DOUBLE_BACON_BURGER = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764120985100-images.jpeg";
    private static final String URL_ICE_CREAM = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764129639969-ICE_CREAM.jpg";
    private static final String URL_WATER = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764129746628-Smart_water_1.jpg";
    private static final String URL_FANTA = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764129883640-Untitled.jpeg";
    private static final String URL_CAPPELLETTI_WHITE_SAUCE = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764130341860-cappelletti.jpg";
    private static final String URL_LATTE = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764130939903-latte.jpg";
    private static final String URL_CAPPUCCINO = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764130889624-cappuccino.jpeg";

    private static final String URL_DOUBLE_BACON_WITH_FRIES_AND_SODA = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764131386803-double_bcon_fries.cocucha.jpeg";
    private static final String URL_VEGAN_BURGER_WITH_FRIES = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764131101767-vegan_with_fries.jpg";
    private static final String URL_MILANESA_DE_CARNE = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764133286303-Milanesa.jpg";
    private static final String URL_MILANESA_DE_MONDONGO = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764133310266-milanesaMondongo.jpeg";
    private static final String URL_MILANESA_WITH_FRIES = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764133349696-milaConFritas.jpg";
    private static final String URL_PROMOTION_ONE_SAN_ONE_COFFEE = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764137356245-with_one.png";
    private static final String URL_SANDWITCH = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764137677554-SANDWITCH.jpeg";
    private static final String URL_GUAYMALLEN = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764139418289-alfajor1.png";
    private static final String URL_RASTA = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764139401864-alfajor2.jpg";
    private static final String URL_PROMOTION_1_ALFAJOR_FREE = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764139515492-3X1alfajor.png";
    private static final String URL_SALAD = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764141686146-ensalada.jpg";
    private static final String URL_PROMOTIONS_20_OFF_SALADS_TUESDAY = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764141893811-salads_promo.png";
    private static final String URL_5000_OFF = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764142931596-5000off.png";
    private static final String URL_COMPROBANTE = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764148404700-compronterandom.jpeg";
    private static final @Size(max = 4000) @org.hibernate.validator.constraints.URL(regexp = "https?://.+", message = "{Promotion.urlImage.URL}") String URL_PROMOTION_10_PERCENT_FIUBA_EMAIL = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764187377534-10forfiubaemails.png";
    private static final @Size(max = 4000) @org.hibernate.validator.constraints.URL(regexp = "https?://.+", message = "{Promotion.urlImage.URL}") String URL_PROMOTION_2X1_PIZZAS_AFTER_18 = "https://sqccfsqynvlxewsfanag.supabase.co/storage/v1/object/public/images/products/1764187260867-pizza2x16pm.png";
    private IngredientDTO lettuce;
    private IngredientDTO tomato;
    private IngredientDTO beefPatty;
    private IngredientDTO pepperoni;
    private IngredientDTO burgerBun;
    private IngredientDTO pizzaBread;
    private IngredientDTO potato;
    private IngredientDTO cokeIngredient;
    private IngredientDTO milanesaCarne;
    private IngredientDTO milanesaMondongo;
    private IngredientDTO alfajorGuaymallenIngredient;
    private IngredientDTO alfajorRastaIngredient;
    private IngredientDTO vanillaIceCream;
    private IngredientDTO chocolateSauce;
    private IngredientDTO veganPatty;
    private IngredientDTO waterIngredient;
    private IngredientDTO fantaIngredient;
    private IngredientDTO cappelletti;
    private IngredientDTO whiteSauce;
    private IngredientDTO coffe;
    private IngredientDTO sugar;
    private IngredientDTO milk;
    private IngredientDTO cheese;

    private CategoryDTO beverages;
    private CategoryDTO pasta;
    private CategoryDTO friesCategory;
    private CategoryDTO snacks;
    private CategoryDTO coffeeCategory;
    private CategoryDTO burgers;
    private CategoryDTO pizzas;
    private CategoryDTO desserts;
    private CategoryDTO veganCategory;
    private CategoryDTO premiumBurgers;
    private CategoryDTO milanesasCategory;
    private CategoryDTO sandwichesCategory;
    private CategoryDTO alfajoresCategory;
    private CategoryDTO salads;

    private ProductDTO classicHamburgerProduct;
    private ProductDTO cokeProduct;
    private ProductDTO friesProduct;
    private ProductDTO cappellettiWithWhiteSauceProduct;
    private ProductDTO veganBurgerProduct;
    private ProductDTO doubleBaconBurgerProduct;
    private ProductDTO iceCreamProduct;
    private ProductDTO waterProduct;
    private ProductDTO fantaProduct;
    private ProductDTO latte;
    private ProductDTO cappuccino;
    private ProductDTO pepperoniPizza;
    private ProductDTO cheesePizza;
    private ProductDTO milanesaCarneProduct;
    private ProductDTO milanesaMondongoProduct;
    private ProductDTO sandwitchProduct;
    private ProductDTO alfajorGuaymallen;
    private ProductDTO alfajorRasta;
    private ProductDTO saladProduct;

    @Bean
    public CommandLineRunner seedData(
            CategoryService categoryService,
            ProductService productService,
            IngredientService ingredientService,
            ComboService comboService,
            PromotionCrudService promotionService,
            UserService userService,
            OrderService orderService) {
        return args -> {
            userService.userCreateSeeder(
                    new UserCreateDTO(
                            "Kraska1",
                            "rk@fi.uba.ar",
                            "password1",
                            "ROLE_USER",
                            "Rocio",
                            "Kraska",
                            21,
                            "Other",
                            "Some address",
                            null));
            userService.userCreateSeeder(
                    new UserCreateDTO(
                            "Paul",
                            "paulmaccarney@gmail.com",
                            "password1",
                            "ROLE_USER",
                            "Paul",
                            "Maccarney",
                            22,
                            "Male",
                            "Some address",
                            null));

            if (ingredientService.isEmpty()) {
                lettuce = ingredientService.createIngredient(new IngredientCreateDTO("Lettuce", 10));
                tomato = ingredientService.createIngredient(new IngredientCreateDTO("Tomato", 10));
                pepperoni = ingredientService.createIngredient(new IngredientCreateDTO("Pepperoni", 100));
                beefPatty = ingredientService.createIngredient(new IngredientCreateDTO("Beef Patty", 10));
                pizzaBread = ingredientService.createIngredient(new IngredientCreateDTO("Pizza Bread", 100));
                burgerBun = ingredientService.createIngredient(new IngredientCreateDTO("Burger Bun", 10));
                potato = ingredientService.createIngredient(new IngredientCreateDTO("Potato", 10));
                cokeIngredient = ingredientService.createIngredient(new IngredientCreateDTO("Coca-Cola Syrup", 10));

                vanillaIceCream = ingredientService.createIngredient(new IngredientCreateDTO("Vanilla Ice Cream", 10));
                chocolateSauce = ingredientService.createIngredient(new IngredientCreateDTO("Chocolate Sauce", 10));
                veganPatty = ingredientService.createIngredient(new IngredientCreateDTO("Vegan Patty", 10));
                waterIngredient = ingredientService.createIngredient(new IngredientCreateDTO("Water", 10));
                fantaIngredient = ingredientService.createIngredient(new IngredientCreateDTO("Fanta Syrup", 10));
                cappelletti = ingredientService.createIngredient(new IngredientCreateDTO("Cappelletti Pasta", 10));
                whiteSauce = ingredientService.createIngredient(new IngredientCreateDTO("White Sauce", 10));
                coffe = ingredientService.createIngredient(new IngredientCreateDTO("Coffee", 10));
                sugar = ingredientService.createIngredient(new IngredientCreateDTO("Sugar", 10));
                milk = ingredientService.createIngredient(new IngredientCreateDTO("Milk", 10));
                cheese = ingredientService.createIngredient(new IngredientCreateDTO("Cheese", 100));
                milanesaCarne = ingredientService.createIngredient(new IngredientCreateDTO("Milanesa de Carne", 10));
                milanesaMondongo = ingredientService
                        .createIngredient(new IngredientCreateDTO("Milanesa de Mondongo", 10));
                alfajorGuaymallenIngredient = ingredientService
                        .createIngredient(new IngredientCreateDTO("Alfajor Guaymallen", 10));
                alfajorRastaIngredient = ingredientService
                        .createIngredient(new IngredientCreateDTO("Alfajor Rasta", 10));
            }

            if (categoryService.isEmpty()) {
                beverages = categoryService.createCategory(new CategoryCreateDTO("Beverages"));
                pasta = categoryService.createCategory(new CategoryCreateDTO("Pasta"));
                snacks = categoryService.createCategory(new CategoryCreateDTO("Snacks"));
                burgers = categoryService.createCategory(new CategoryCreateDTO("Burgers"));
                friesCategory = categoryService.createCategory(new CategoryCreateDTO("Fries"));
                desserts = categoryService.createCategory(new CategoryCreateDTO("Desserts"));
                veganCategory = categoryService.createCategory(new CategoryCreateDTO("Vegan"));
                premiumBurgers = categoryService.createCategory(new CategoryCreateDTO("Premium Burgers"));
                pizzas = categoryService.createCategory(new CategoryCreateDTO("Pizzas"));
                coffeeCategory = categoryService.createCategory(new CategoryCreateDTO("Coffee"));
                milanesasCategory = categoryService.createCategory(new CategoryCreateDTO("Milanesas"));
                sandwichesCategory = categoryService.createCategory(new CategoryCreateDTO("Sandwich"));
                alfajoresCategory = categoryService.createCategory(new CategoryCreateDTO("Alfajores"));
                salads = categoryService.createCategory(new CategoryCreateDTO("Salads"));
            }

            if (productService.isEmpty()) {

                classicHamburgerProduct = productService.createProduct(new ProductCreateDTO(
                        "Classic Hamburger",
                        "With lettuce, tomato and beef.",
                        URL_IMG_CLASSIC_HAMBURGER,
                        1500.0,
                        List.of(
                                new ProductIngredientCreateRequestDTO(lettuce.id(), 2.0),
                                new ProductIngredientCreateRequestDTO(tomato.id(), 1.0),
                                new ProductIngredientCreateRequestDTO(beefPatty.id(), 1.0),
                                new ProductIngredientCreateRequestDTO(burgerBun.id(), 1.0)),
                        List.of(burgers.id())));

                cokeProduct = productService.createProduct(new ProductCreateDTO(
                        "Coca-Cola",
                        "Refreshing carbonated drink.",
                        URL_IMG_COKE,
                        500.0,
                        List.of(new ProductIngredientCreateRequestDTO(cokeIngredient.id(), 1.0)),
                        List.of(beverages.id())));

                friesProduct = productService.createProduct(new ProductCreateDTO(
                        "Fries",
                        "Crispy fried potatoes.",
                        URL_IMG_FRIES,
                        700.0,
                        List.of(new ProductIngredientCreateRequestDTO(potato.id(), 1.0)),
                        List.of(friesCategory.id())));

                veganBurgerProduct = productService.createProduct(new ProductCreateDTO(
                        "Vegan Burger",
                        "Plant-based burger with fresh vegetables.",
                        URL_VEGAN_BURGER,
                        1700.0,
                        List.of(
                                new ProductIngredientCreateRequestDTO(veganPatty.id(), 1.0),
                                new ProductIngredientCreateRequestDTO(lettuce.id(), 2.0),
                                new ProductIngredientCreateRequestDTO(tomato.id(), 1.0),
                                new ProductIngredientCreateRequestDTO(burgerBun.id(), 1.0)),
                        List.of(veganCategory.id(), burgers.id())));
                doubleBaconBurgerProduct = productService.createProduct(new ProductCreateDTO(
                        "Double Bacon Burger",
                        "Double beef patties, bacon and melted cheese.",
                        URL_DOUBLE_BACON_BURGER,
                        2400.0,
                        List.of(
                                new ProductIngredientCreateRequestDTO(beefPatty.id(), 2.0),
                                new ProductIngredientCreateRequestDTO(burgerBun.id(), 1.0)),
                        List.of(premiumBurgers.id(), burgers.id())));
                iceCreamProduct = productService.createProduct(new ProductCreateDTO(
                        "Vanilla Ice Cream",
                        "Vanilla ice cream topped with chocolate sauce.",
                        URL_ICE_CREAM,
                        800.0,
                        List.of(
                                new ProductIngredientCreateRequestDTO(vanillaIceCream.id(), 1.0),
                                new ProductIngredientCreateRequestDTO(chocolateSauce.id(), 1.0)),
                        List.of(desserts.id())));
                waterProduct = productService.createProduct(new ProductCreateDTO(
                        "Water Bottle",
                        "Purified mineral water.",
                        URL_WATER,
                        400.0,
                        List.of(new ProductIngredientCreateRequestDTO(waterIngredient.id(), 1.0)),
                        List.of(beverages.id())));
                fantaProduct = productService.createProduct(new ProductCreateDTO(
                        "Fanta",
                        "Orange-flavored soda.",
                        URL_FANTA,
                        500.0,
                        List.of(new ProductIngredientCreateRequestDTO(fantaIngredient.id(), 1.0)),
                        List.of(beverages.id())));
                cappellettiWithWhiteSauceProduct = productService.createProduct(new ProductCreateDTO(
                        "Cappelletti with White Sauce",
                        "Cappelletti pasta served with a creamy white sauce.",
                        URL_CAPPELLETTI_WHITE_SAUCE,
                        1800.0,
                        List.of(
                                new ProductIngredientCreateRequestDTO(cappelletti.id(), 1.0),
                                new ProductIngredientCreateRequestDTO(whiteSauce.id(), 1.0)),
                        List.of(pasta.id())));
                latte = productService.createProduct(new ProductCreateDTO(
                        "Latte",
                        "Espresso with steamed milk.",
                        URL_LATTE,
                        600.0,
                        List.of(
                                new ProductIngredientCreateRequestDTO(coffe.id(), 1.0),
                                new ProductIngredientCreateRequestDTO(milk.id(), 1.0),
                                new ProductIngredientCreateRequestDTO(sugar.id(), 1.0)),
                        List.of(coffeeCategory.id(), beverages.id())));
                cappuccino = productService.createProduct(new ProductCreateDTO(
                        "Cappuccino",
                        "Espresso with steamed milk and milk foam.",
                        URL_CAPPUCCINO,
                        700.0,
                        List.of(
                                new ProductIngredientCreateRequestDTO(coffe.id(), 2.0),
                                new ProductIngredientCreateRequestDTO(milk.id(), 1.0),
                                new ProductIngredientCreateRequestDTO(sugar.id(), 1.0)),
                        List.of(coffeeCategory.id(), beverages.id())));
                milanesaCarneProduct = productService.createProduct(new ProductCreateDTO(
                        "Milanesa de Carne",
                        "Delicious breaded meat cutlet.",
                        URL_MILANESA_DE_CARNE,
                        2000.0,
                        List.of(
                                new ProductIngredientCreateRequestDTO(milanesaCarne.id(), 1.0)),
                        List.of(milanesasCategory.id())));
                milanesaMondongoProduct = productService.createProduct(new ProductCreateDTO(
                        "Milanesa de Mondongo",
                        "Tasty breaded tripe cutlet.",
                        URL_MILANESA_DE_MONDONGO,
                        2200.0,
                        List.of(
                                new ProductIngredientCreateRequestDTO(milanesaMondongo.id(), 1.0)),
                        List.of(milanesasCategory.id())));
                sandwitchProduct = productService.createProduct(new ProductCreateDTO(
                        "Ham and Cheese Sandwich",
                        "Classic ham and cheese sandwich with lettuce and tomato.",
                        URL_SANDWITCH,
                        1200.0,
                        List.of(
                                new ProductIngredientCreateRequestDTO(burgerBun.id(), 2.0),
                                new ProductIngredientCreateRequestDTO(beefPatty.id(), 1.0),
                                new ProductIngredientCreateRequestDTO(lettuce.id(), 1.0),
                                new ProductIngredientCreateRequestDTO(tomato.id(), 1.0)),
                        List.of(sandwichesCategory.id())));

                alfajorGuaymallen = productService.createProduct(new ProductCreateDTO(
                        "Alfajor Guaymallen",
                        "Traditional Argentine alfajor filled with dulce de leche and coated in chocolate.",
                        URL_GUAYMALLEN,
                        300.0,
                        List.of(
                                new ProductIngredientCreateRequestDTO(alfajorGuaymallenIngredient.id(), 1.0)),
                        List.of(alfajoresCategory.id(), desserts.id())));
                alfajorRasta = productService.createProduct(new ProductCreateDTO(
                        "Alfajor Rasta",
                        "Delicious alfajor with coconut coating and dulce de leche filling.",
                        URL_RASTA,
                        350.0,
                        List.of(
                                new ProductIngredientCreateRequestDTO(alfajorRastaIngredient.id(), 1.0)),
                        List.of(alfajoresCategory.id(), desserts.id())));
                saladProduct = productService.createProduct(new ProductCreateDTO(
                        "Fresh Garden Salad",
                        "A mix of fresh lettuce, tomato, and other vegetables.",
                        URL_SALAD,
                        900.0,
                        List.of(
                                new ProductIngredientCreateRequestDTO(lettuce.id(), 2.0),
                                new ProductIngredientCreateRequestDTO(tomato.id(), 1.0)),
                        List.of(salads.id())));
                pepperoniPizza = productService.createProduct(new ProductCreateDTO(
                        "Pepperoni Pizza",
                        "Delicious and classic pepperoni pizza",
                        URL_IMG_PEPPERONI_PIZZA,
                        8000.0,
                        List.of(
                                new ProductIngredientCreateRequestDTO(pepperoni.id(), 5.0),
                                new ProductIngredientCreateRequestDTO(pizzaBread.id(), 1.0)),
                        List.of(pizzas.id())));
                cheesePizza = productService.createProduct(new ProductCreateDTO(
                        "Cheese Pizza",
                        "Delicious and classic cheese pizza",
                        URL_IMG_CHEESE_PIZZA,
                        7000.0,
                        List.of(
                                new ProductIngredientCreateRequestDTO(cheese.id(), 5.0),
                                new ProductIngredientCreateRequestDTO(pizzaBread.id(), 1.0)),
                        List.of(pizzas.id())));

            }

            if (comboService.isEmpty()) {

                comboService.createCombo(new ComboCreateDTO(
                        "Classic Burger Combo",
                        "Hamburger, fries and Coca-Cola.",
                        URL_IMG_COMBO_CLASSIC,
                        2500.0,
                        List.of(
                                new ComboProductCreateRequestDTO(classicHamburgerProduct.id(), 1.0),
                                new ComboProductCreateRequestDTO(friesProduct.id(), 1.0),
                                new ComboProductCreateRequestDTO(cokeProduct.id(), 1.0)),
                        List.of(burgers.id(), friesCategory.id(), beverages.id())));

                comboService.createCombo(new ComboCreateDTO(
                        "Premium Double Bacon Combo",
                        "Double Bacon Burger, fries and a soda.",
                        URL_DOUBLE_BACON_WITH_FRIES_AND_SODA,
                        3500.0,
                        List.of(
                                new ComboProductCreateRequestDTO(doubleBaconBurgerProduct.id(), 1.0),
                                new ComboProductCreateRequestDTO(friesProduct.id(), 1.0),
                                new ComboProductCreateRequestDTO(cokeProduct.id(), 1.0)),
                        List.of(premiumBurgers.id(), friesCategory.id(), beverages.id())));

                comboService.createCombo(new ComboCreateDTO(
                        "Vegan Combo",
                        "Vegan Burger, fries and water.",
                        URL_VEGAN_BURGER_WITH_FRIES,
                        2800.0,
                        List.of(
                                new ComboProductCreateRequestDTO(veganBurgerProduct.id(), 1.0),
                                new ComboProductCreateRequestDTO(friesProduct.id(), 1.0),
                                new ComboProductCreateRequestDTO(waterProduct.id(), 1.0)),
                        List.of(veganCategory.id(), friesCategory.id(), beverages.id())));
                comboService.createCombo(new ComboCreateDTO(
                        "Milanesa with fries",
                        "Milanesa de Carne with fries.",
                        URL_MILANESA_WITH_FRIES,
                        4000.0,
                        List.of(
                                new ComboProductCreateRequestDTO(milanesaCarneProduct.id(), 1.0),
                                new ComboProductCreateRequestDTO(friesProduct.id(), 1.0)),
                        List.of(milanesasCategory.id(), friesCategory.id())));
                if (promotionService.isEmpty()) {
                    OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
                    OffsetDateTime endOfYear = OffsetDateTime.parse("2025-12-31T23:59:59Z");

                    promotionService.create(new PromotionUpsertDTO(
                            "Free Coffee with Any Sandwich",
                            10,
                            true,
                            CombiningMode.NORMAL,
                            now,
                            endOfYear,
                            URL_PROMOTION_ONE_SAN_ONE_COFFEE,
                            new ItemUnitsInCategoryAtLeast(
                                    CategoryKey.byName("Sandwich"),
                                    1),
                            new BuyXGetY(
                                    1,
                                    1,
                                    new ItemSelector.InCategory(CategoryKey.byName("Sandwich")),
                                    new ItemSelector.InCategory(CategoryKey.byName("Coffee")),
                                    null)));

                    promotionService.create(new PromotionUpsertDTO(
                            "3x2 on alfajores",
                            10,
                            true,
                            CombiningMode.STACKABLE,
                            now,
                            endOfYear,
                            URL_PROMOTION_1_ALFAJOR_FREE,
                            new ItemUnitsInCategoryAtLeast(
                                    CategoryKey.byName("Alfajores"),
                                    3),
                            new NForMInSelector(
                                    3,
                                    2,
                                    new ItemSelector.InCategory(CategoryKey.byName("Alfajores")),
                                    null)));

                    promotionService.create(new PromotionUpsertDTO(
                            "20% off Salads on Tuesdays",
                            8,
                            true,
                            CombiningMode.NORMAL,
                            now,
                            endOfYear,
                            URL_PROMOTIONS_20_OFF_SALADS_TUESDAY,
                            new And(List.of(
                                    new DayOfWeekIn(Set.of(2)),
                                    new ItemUnitsInCategoryAtLeast(CategoryKey.byName("Salads"), 1))),
                            new PercentOff(
                                    20.0,
                                    "Salads",
                                    null)));

                    promotionService.create(new PromotionUpsertDTO(
                            "5000 off over 30000",
                            9,
                            true,
                            CombiningMode.EXCLUSIVE,
                            now,
                            endOfYear,
                            URL_5000_OFF,
                            new Ge("cart.subtotal", 3000000.0),
                            new FixedOff(500000, null, null)));
                    promotionService.create(new PromotionUpsertDTO(
                            "2x1 Pizzas after 6 PM",
                            7,
                            true,
                            CombiningMode.NORMAL,
                            now,
                            endOfYear,
                            URL_PROMOTION_2X1_PIZZAS_AFTER_18,
                            new And(List.of(
                                    new TimeOfDayBetween("18:00", "23:59"),
                                    new ItemUnitsInCategoryAtLeast(CategoryKey.byName("Pizzas"), 2))),
                            new BuyXGetY(
                                    2,
                                    1,
                                    new ItemSelector.InCategory(CategoryKey.byName("Pizzas")),
                                    new ItemSelector.InCategory(CategoryKey.byName("Pizzas")),
                                    null)));

                    promotionService.create(new PromotionUpsertDTO(
                            "10% off for FIUBA email addresses",
                            6,
                            true,
                            CombiningMode.STACKABLE,
                            now,
                            endOfYear,
                            URL_PROMOTION_10_PERCENT_FIUBA_EMAIL,
                            new SegmentIn(Set.of("FIUBA")),
                            new PercentOff(
                                    10.0,
                                    null,
                                    null)));
                }

            }
            JwtUserDetails userDetails = new JwtUserDetails("Kraska1", "ROLE_USER");
            orderService.createOrder(userDetails, new OrderRequestDTO(
                    PaymentMethod.CASH,
                    "",
                    List.of(
                            new OrderItemRequestDTO(classicHamburgerProduct.id(), OrderItemType.PRODUCT, 2.0),
                            new OrderItemRequestDTO(friesProduct.id(), OrderItemType.PRODUCT, 1.0),
                            new OrderItemRequestDTO(cokeProduct.id(), OrderItemType.PRODUCT, 1.0)),
                    4200.0f));
            orderService.createOrder(userDetails, new OrderRequestDTO(
                    PaymentMethod.TRANSFER,
                    URL_COMPROBANTE,
                    List.of(
                            new OrderItemRequestDTO(veganBurgerProduct.id(), OrderItemType.PRODUCT, 1.0),
                            new OrderItemRequestDTO(friesProduct.id(), OrderItemType.PRODUCT, 1.0),
                            new OrderItemRequestDTO(waterProduct.id(), OrderItemType.PRODUCT, 1.0)),
                    2800.0f));
        };
    }
}
