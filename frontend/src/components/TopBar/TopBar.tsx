import React from "react";
import { Link } from "wouter";

import { useToken } from "@/services/TokenContext";

import styles from "./TopBar.module.css";

export function TopBar() {
  const [tokenState, setTokenState] = useToken();
  const isLoggedOut = tokenState.state === "LOGGED_OUT";

  return (
    <nav className={styles.topBar} aria-label="Top bar">
      <ul className={styles.menu}>
        {isLoggedOut ? (
          <>
            <li>
              <Link href="/login">Log in</Link>
            </li>
            <li>
              <Link href="/signup">Sign Up</Link>
            </li>
            <li>
              <Link href="/products">Products</Link>
            </li>
          </>
        ) : (
          <>
            <li>
              <Link href="/under-construction">Main Page</Link>
            </li>
            <li>
              <Link href="/products">Products</Link>
            </li>
            <li>
              <Link href="/brands">Brands</Link>
            </li>
            <li>
              <button onClick={() => setTokenState({ state: "LOGGED_OUT" })}>Log out</button>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}
