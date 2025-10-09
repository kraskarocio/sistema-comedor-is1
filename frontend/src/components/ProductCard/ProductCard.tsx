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

export default function ProductCard({ product, onClick }: Props) {
    return (
        <article
            className={styles.card}
            role="button"
            tabIndex={0}
            onClick={() => onClick?.(product.id)}
            onKeyDown={(e) => e.key === "Enter" && onClick?.(product.id)}
        >
            <div className={styles.imageWrap}>
                {/* eslint-disable-next-line jsx-a11y/alt-text */}
                <img src={product.imageUrl} alt={product.name} />
                <div className={styles.badges}>
                    {badgeForCategory(product.category)}
                    {product.diets?.includes("vegan") && <span className={styles.tag}>Vegan</span>}
                    {product.diets?.includes("vegetarian") && <span className={styles.tag}>Veggie</span>}
                    {product.diets?.includes("gluten-free") && <span className={styles.tag}>GF</span>}
                </div>
            </div>
            <div className={styles.body}>
                <p className={styles.vendor}>{product.vendorName ?? "—"}</p>
                <div className={styles.row}>
                    <p className={styles.price}>
                        {new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(
                            product.price
                        )}
                    </p>
                    <h3 className={styles.title}>{product.name}</h3>
                    {!!product.spicyLevel && (
                        <span className={styles.spicy} aria-label={`Spicy level ${product.spicyLevel}`}>
                            {spicyIcon(product.spicyLevel)}
                        </span>
                    )}
                </div>
            </div>
        </article>
    );
}

