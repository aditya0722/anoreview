"use client"
import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "./ui/navigation-menu";
import { useSession, signOut } from "next-auth/react";
import { Button } from "./ui/button";

export default function SiteNavigation() {
  
  const { data: session, status } = useSession();
  if (status === "loading") {
    return null;
  }

  const isAuthenticated = status === "authenticated";
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="shrink-0 text-base font-semibold tracking-tight text-foreground">
          AnnoReview
        </Link>

        <NavigationMenu aria-label="Main navigation" className="hidden sm:flex">
          <NavigationMenuList className="gap-1">
            <NavigationMenuItem>
              <NavigationMenuLink href="/">Home</NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="/dashboard">Dashboard</NavigationMenuLink>
            </NavigationMenuItem>

            {!isAuthenticated && 
            <NavigationMenuItem>

              <NavigationMenuLink href="/sign-in">Sign in</NavigationMenuLink>
            </NavigationMenuItem>
            }
          </NavigationMenuList>
        </NavigationMenu>
      <div className=" gap-2 flex  h-full items-center">
      {isAuthenticated? (
         <Button
         onClick={()=>signOut()}
         
          variant={"destructive"}>
          Log out
        </Button>
      ):(
        <>
        
          <Link
            href="/sign-in"
            className="ml-auto text-sm font-medium text-muted-foreground hover:text-foreground sm:hidden"
          >
            Sign in
          </Link>

          <Link
            href="/sign-up"
            className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Get started
          </Link>
        </>
      ) }
        
        
       </div> 
      </div>
    </header>
  );
}
