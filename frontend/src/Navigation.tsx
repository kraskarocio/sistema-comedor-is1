import { Redirect, Route, Switch } from 'wouter';

import { BrandCreateScreen } from '@/screens/BrandCreateScreen';
import { BrandDetailScreen } from '@/screens/BrandDetailScreen';
import { BrandListScreen } from '@/screens/BrandListScreen';
import { LoginScreen } from '@/screens/LoginScreen';
import { MainScreen } from '@/screens/MainScreen';
import { ProductListScreen } from '@/screens/ProductListScreen';
import { SignupScreen } from '@/screens/SignupScreen';
import { useToken } from '@/services/TokenContext';

import AdminIngredientAddScreen from './screens/AdminIngredientAddScreen';
import { ProductAddAdminScreen } from './screens/ProductAddAdminScreen';
import { ProductAdminScreen } from './screens/ProductAdminScreen';
import PromotionsScreen from './screens/PromotionsScreen';

export const Navigation = () => {
  const [tokenState] = useToken();
  switch (tokenState.state) {
    case 'LOGGED_IN':
    case 'REFRESHING':
      return (
        <Switch>
          <Route path="/brands">
            <BrandListScreen />
          </Route>
          <Route path="/brands/new">
            <BrandCreateScreen />
          </Route>
          <Route path="/brands/:id">{({ id }) => <BrandDetailScreen id={id} />}</Route>
          <Route path="/">
            <MainScreen />
          </Route>
          <Route path="/products">
            <ProductListScreen />
          </Route>
          <Route path="/admin-products">
            <ProductAdminScreen />
          </Route>
          <Route path="/products/:category">
            <ProductListScreen />
          </Route>
          <Route path="/admin-ingredients-add">
            <AdminIngredientAddScreen />
          </Route>
          <Route path="/admin-products-add">
            <ProductAddAdminScreen />
          </Route>
          <Route path="/admin-promotions">
            <PromotionsScreen />
          </Route>
          <Route>
            <Redirect href="/" />
          </Route>
        </Switch>
      );
    case 'LOGGED_OUT':
      return (
        <Switch>
          <Route path="/login">
            <LoginScreen />
          </Route>
          <Route path="/signup">
            <SignupScreen />
          </Route>
          <Route path="/admin-products">
            <ProductAdminScreen />
          </Route>
          <Route path="/admin-ingredients-add">
            <AdminIngredientAddScreen />
          </Route>
          <Route path="/admin-products-add">
            <ProductAddAdminScreen />
          </Route>
          <Route>
            <Redirect href="/login" />
          </Route>
        </Switch>
      );
    default:
      // Make the compiler check this is unreachable
      return tokenState satisfies never;
  }
};
