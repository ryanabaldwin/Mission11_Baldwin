Bootstrap extras (what I added)

I used Bootstrap’s navbar at the top of the site so you get a responsive menu with Books and Cart links. On small screens, the hamburger button opens and closes that menu. The cart link can show a little badge with how many items are in the cart.

I also used Bootstrap’s modal (popup) for Clear Cart. When you click Clear Cart, a dialog asks you to confirm; Cancel closes it, and Clear empties the cart. Bootstrap’s JavaScript is included so the navbar menu and modal open/close work.

Where to look: frontend/src/components/SiteNavbar.tsx (navbar) and frontend/src/pages/CartPage.tsx (clear-cart popup). The Bootstrap script is loaded in frontend/src/main.tsx.
