import { Redirect, Route, Switch } from 'wouter';

import { getRoutesForState } from '@/routes';
import { useDecodedToken, useToken } from '@/services/TokenContext';

export const Navigation = () => {
  const [tokenState] = useToken();
  const maybeDecodedToken = useDecodedToken();

  const decodedToken = tokenState.state === 'LOGGED_IN' ? (maybeDecodedToken ?? undefined) : undefined;

  const routes = getRoutesForState(tokenState, decodedToken ?? undefined);

  if (!routes || routes.length === 0) return null;

  return (
    <Switch>
      {routes.map((route) =>
        route.redirectIfNotAllowed ? (
          <Route key={route.path} path={route.path}>
            <Redirect href={route.redirectIfNotAllowed} />
          </Route>
        ) : (
          <Route key={route.path} path={route.path}>
            {route.component}
          </Route>
        ),
      )}

      <Route>{tokenState.state === 'LOGGED_IN' ? <Redirect href="/" /> : <Redirect href="/login" />}</Route>
    </Switch>
  );
};
