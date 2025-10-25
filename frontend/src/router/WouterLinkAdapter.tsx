import * as React from "react";
import { useLocation } from "wouter";

type Props = React.PropsWithChildren<{
  to: string;
  replace?: boolean;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}>;

export const WouterLinkAdapter = React.forwardRef<HTMLAnchorElement, Props>(
  ({ to, replace, onClick, children, ...rest }, ref) => {
    const [, navigate] = useLocation();
    return (
      <a
        ref={ref}
        href={to}
        onClick={(e) => {
          e.preventDefault();
          onClick?.(e);
          navigate(to, { replace });
        }}
        {...rest}
      >
        {children}
      </a>
    );
  },
);
WouterLinkAdapter.displayName = "WouterLinkAdapter";
