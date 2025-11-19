import React from 'react';

import { BrandCreateScreen } from '@/screens/BrandCreateScreen';
import { BrandDetailScreen } from '@/screens/BrandDetailScreen';
import { BrandListScreen } from '@/screens/BrandListScreen';
import { ComboDetailScreen } from '@/screens/ComboDetailScreen';
import { ComboListScreen } from '@/screens/ComboListScreen';
import { LoginScreen } from '@/screens/LoginScreen';
import { MainScreen } from '@/screens/MainScreen';
import { PrincipalMenuScreen } from '@/screens/PrincipalMenuScreen';
import { ProductDetailScreen } from '@/screens/ProductDetailScreen';
import { ProductListScreen } from '@/screens/ProductListScreen';
import { SignupScreen } from '@/screens/SignupScreen';
import { DecodedToken, TokenContextData } from '@/services/TokenContext';

import { UserRole } from './common/constants';
import { MyOrdersScreen } from './screens/MyOrdersScreen';
import { CategoryAdminScreen } from './screens/admin/CategoryAdminScreen';
import { CategoryCreateAdminScreen } from './screens/admin/CategoryCreateAdminScreen';
import { ComboAdminScreen } from './screens/admin/ComboAdminScreen';
import { ComboCreateAdminScreen } from './screens/admin/ComboCreateAdminScreen';
import { EmployeeAdminScreen } from './screens/admin/EmployeeAdminScreen';
import { EmployeeCreateAdminScreen } from './screens/admin/EmployeeCreateAdminScreen';
import { IngredientAdminScreen } from './screens/admin/IngredientAdminScreen';
import { IngredientCreateAdminScreen } from './screens/admin/IngredientCreateAdminScreen';
import { MainAdminScreen } from './screens/admin/MainAdminScreen';
import { ProductAdminScreen } from './screens/admin/ProductAdminScreen';
import { ProductCreateAdminScreen } from './screens/admin/ProductCreateAdminScreen';
import PromotionRoutes from './screens/admin/PromotionRoutes';
import { MainEmployeeScreen } from './screens/employee/MainEmployeeScreen';
import { CartScreen } from './screens/user/CartScreen';
<<<<<<< HEAD
import { CashPaymentScreen } from './screens/user/CashPaymentScreen';
import { PaymentMethodScreen } from './screens/user/PaymentMethodScreen';
import { TransferPaymentScreen } from './screens/user/TransferPaymentScreen';
=======
import { ForgotPasswordScreen } from '@/screens/ForgotPasswordScreen.tsx';
import { ResetPasswordScreen } from '@/screens/ResetPasswordScreen.tsx';
>>>>>>> 9-forgotPasswordScreen

export interface RouteConfig {
  path: string;
  component?: React.ReactNode | ((params: Record<string, string>) => React.ReactNode);
  redirectIfNotAllowed?: string;
}

export type Routes = {
  LOGGED_OUT: RouteConfig[];
  REFRESHING: RouteConfig[];
  LOGGED_IN: Record<UserRole, RouteConfig[]>;
};

export const ROUTES: Routes = {
  LOGGED_OUT: [
    { path: '/employee', component: <MainEmployeeScreen /> },
    { path: '/menu', component: <PrincipalMenuScreen /> },
    { path: '/paymentMethodSelection', component: <PaymentMethodScreen /> },
    { path: '/transferPaymentMethod', component: <TransferPaymentScreen /> },
    { path: '/cashPaymentMethod', component: <CashPaymentScreen /> },
    { path: '/creditCard', component: <CashPaymentScreen /> },
    { path: '/signup', component: <SignupScreen /> },
    { path: '/login', component: <LoginScreen /> },
    { path: '/forgot-password', component: <ForgotPasswordScreen /> },
    { path: '/reset', component: <ResetPasswordScreen /> },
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
      { path: '/admin/categories', component: <CategoryAdminScreen /> },
      { path: '/admin/categories/add', component: <CategoryCreateAdminScreen /> },
      { path: '/products/:id', component: (params: Record<string, string>) => <ProductDetailScreen id={params.id!} /> },
      { path: '/combos', component: <ComboListScreen /> },
      { path: '/combos/:id', component: (params: Record<string, string>) => <ComboDetailScreen id={params.id!} /> },
      { path: '/admin/promotions', component: <PromotionRoutes /> },
      { path: '/admin/promotions/add', component: <PromotionRoutes /> },
      { path: '/admin/promotions/:id/edit', component: () => <PromotionRoutes /> },
      { path: '/admin/promotions/new-json', component: <PromotionRoutes /> },
      { path: '/admin/promotions/:id/edit-json', component: () => <PromotionRoutes /> },
    ],
    ROLE_USER: [
      { path: '/', component: <PrincipalMenuScreen /> },
      { path: '/cart', component: <CartScreen /> },
      { path: '/transferPaymentMethod', component: <TransferPaymentScreen /> },
      { path: '/paymentMethodSelection', component: <PaymentMethodScreen /> },
      { path: '/cashPaymentMethod', component: <CashPaymentScreen /> },
      { path: '/products', component: <ProductListScreen /> },
      { path: '/products/:id', component: (params: Record<string, string>) => <ProductDetailScreen id={params.id!} /> },
      { path: '/products/:category', component: <ProductListScreen /> },
      { path: '/combos', component: <ComboListScreen /> },
      { path: '/combos/:id', component: (params: Record<string, string>) => <ComboDetailScreen id={params.id!} /> },
      { path: '/my_orders', component: <MyOrdersScreen /> },
    ],
    ROLE_EMPLOYEE: [{ path: '/', component: <MainEmployeeScreen /> }],
  },
};

export const getRoutesForState = (state: TokenContextData, decodedToken?: DecodedToken) => {
  switch (state.state) {
    case 'LOGGED_OUT':
      return ROUTES.LOGGED_OUT;
    case 'REFRESHING':
      return ROUTES.REFRESHING;
    case 'LOGGED_IN':
      if (!decodedToken) {
        return [{ path: '*', redirectIfNotAllowed: '/login' }];
      }
      return ROUTES.LOGGED_IN[decodedToken.role as UserRole];
    default:
      return [];
  }
};
