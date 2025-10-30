import React from 'react';

import { BrandCreateScreen } from '@/screens/BrandCreateScreen';
import { BrandDetailScreen } from '@/screens/BrandDetailScreen';
import { BrandListScreen } from '@/screens/BrandListScreen';
import { ComboDetailScreen } from '@/screens/ComboDetailScreen';
import { ComboListScreen } from '@/screens/ComboListScreen';
import { LoginScreen } from '@/screens/LoginScreen';
import { MainScreen } from '@/screens/MainScreen';
import { ProductDetailScreen } from '@/screens/ProductDetailScreen';
import { ProductListScreen } from '@/screens/ProductListScreen';
import { SignupScreen } from '@/screens/SignupScreen';
import { DecodedToken, TokenContextData } from '@/services/TokenContext';

import { ComboAdminScreen } from './screens/admin/ComboAdminScreen';
import { ComboCreateAdminScreen } from './screens/admin/ComboCreateAdminScreen';
import { EmployeeAdminScreen } from './screens/admin/EmployeeAdminScreen';
import { EmployeeCreateAdminScreen } from './screens/admin/EmployeeCreateAdminScreen';
import { IngredientAdminScreen } from './screens/admin/IngredientAdminScreen';
import { IngredientCreateAdminScreen } from './screens/admin/IngredientCreateAdminScreen';
import { MainAdminScreen } from './screens/admin/MainAdminScreen';
import { ProductAdminScreen } from './screens/admin/ProductAdminScreen';
import { ProductCreateAdminScreen } from './screens/admin/ProductCreateAdminScreen';

export interface RouteConfig {
  path: string;
  component?: React.ReactNode | ((params: Record<string, string>) => React.ReactNode);
  redirectIfNotAllowed?: string;
}

export type UserRole = 'ROLE_ADMIN' | 'ROLE_USER';

export type Routes = {
  LOGGED_OUT: RouteConfig[];
  REFRESHING: RouteConfig[];
  LOGGED_IN: Record<UserRole, RouteConfig[]>;
};

export const ROUTES: Routes = {
  LOGGED_OUT: [
    { path: '/', component: <MainAdminScreen /> },
    { path: '/admin/ingredients', component: <IngredientAdminScreen /> },
    { path: '/admin/ingredients/add', component: <IngredientCreateAdminScreen /> },
    { path: '/admin/products/add', component: <ProductCreateAdminScreen /> },
    { path: '/admin/products', component: <ProductAdminScreen /> },
    { path: '/admin/combos', component: <ComboAdminScreen /> },
    { path: '/admin/combos/add', component: <ComboCreateAdminScreen /> },
    { path: '/admin/employees', component: <EmployeeAdminScreen /> },
    { path: '/admin/employees/add', component: <EmployeeCreateAdminScreen /> },
    { path: '/signup', component: <SignupScreen /> },
    { path: '/login', component: <LoginScreen /> },
    { path: '/products', component: <ProductListScreen /> },
    { path: '/products/:id', component: (params: Record<string, string>) => <ProductDetailScreen id={params.id!} /> },
    { path: '/combos', component: <ComboListScreen /> },
    { path: '/ingredients', component: <IngredientAdminScreen /> },
    { path: '/combos/:id', component: (params: Record<string, string>) => <ComboDetailScreen id={params.id!} /> },
    { path: '/products/:category', component: <ProductListScreen /> },
    { path: '*', redirectIfNotAllowed: '/login' },
  ],
  REFRESHING: [
    { path: '/', component: <MainScreen /> },
    { path: '/brands', component: <BrandListScreen /> },
    { path: '/brands/new', component: <BrandCreateScreen /> },
    { path: '/brands/:id', component: (params: Record<string, string>) => <BrandDetailScreen id={params.id!} /> },
    { path: '*', redirectIfNotAllowed: '/' },
  ],
  LOGGED_IN: {
    ROLE_ADMIN: [
      { path: '/', component: <MainAdminScreen /> },
      { path: '/admin/ingredients', component: <IngredientAdminScreen /> },
      { path: '/admin/ingredients/add', component: <IngredientCreateAdminScreen /> },
      { path: '/admin/products', component: <ProductAdminScreen /> },
      { path: '/admin/products/add', component: <ProductCreateAdminScreen /> },
      { path: '/admin/combos', component: <ComboAdminScreen /> },
      { path: '/admin/combos/add', component: <ComboCreateAdminScreen /> },
      { path: '/admin/employees', component: <EmployeeAdminScreen /> },
      { path: '/admin/employees/add', component: <EmployeeCreateAdminScreen /> },
      { path: '/products/:id', component: (params: Record<string, string>) => <ProductDetailScreen id={params.id!} /> },
      { path: '/combos', component: <ComboListScreen /> },
      { path: '/combos/:id', component: (params: Record<string, string>) => <ComboDetailScreen id={params.id!} /> },
      { path: '*', redirectIfNotAllowed: '/login' },
    ],
    ROLE_USER: [
      { path: '/', component: <MainScreen /> },
      { path: '/products', component: <ProductListScreen /> },
      { path: '/products/:id', component: (params: Record<string, string>) => <ProductDetailScreen id={params.id!} /> },
      { path: '/products/:category', component: <ProductListScreen /> },
      { path: '/combos', component: <ComboListScreen /> },
      { path: '/combos/:id', component: (params: Record<string, string>) => <ComboDetailScreen id={params.id!} /> },
      { path: '*', redirectIfNotAllowed: '/' },
    ],
  },
};

export const getRoutesForState = (state: TokenContextData, decodedToken?: DecodedToken) => {
  switch (state.state) {
    case 'LOGGED_OUT':
      return ROUTES.LOGGED_OUT;
    case 'REFRESHING':
      return ROUTES.REFRESHING;
    case 'LOGGED_IN':
      if (!decodedToken) return [];
      return ROUTES.LOGGED_IN[decodedToken.role as UserRole];
  }
};
