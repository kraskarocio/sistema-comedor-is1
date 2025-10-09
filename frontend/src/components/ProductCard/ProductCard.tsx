import React from "react";
import type { Product } from "../../models/Product";
import styles from "./ProductCard.module.css";

type Props = {
    product: Product;
    onClick?: (id: number) => void;
};

function badgeForCategory(cat: Product["category"]) {
    const label = {
        burger: "Burger",
        pizza: "Pizza",
        coffee: "Coffee",
        drink: "Drink",
        salad: "Salad",
        dessert: "Dessert",
        side: "Side",
    }[cat];
    return <span className={styles.badge}>{label}</span>;
}

function spicyIcon(level = 0) {
    return "🌶".repeat(level);
}

