import { Redirect, Route, Switch } from 'wouter';
import { getRoutesForState } from '@/routes';
import { useDecodedToken, useToken } from '@/services/TokenContext';

export const Navigation = () => {
  const [tokenState] = useToken();
  const decodedToken = useDecodedToken();

  const routes = getRoutesForState(tokenState, decodedToken ?? undefined);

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
    </Switch>
  );
};