# Inventory System

A simple Node.js + Express backend with a HTML/JavaScript frontend for inventory, delivery, sales, expense, and role-based management.

## Setup

1. Install Node.js and npm if they are not already installed.
2. Open VS Code in the `inventory-system` folder.
3. Run:

```bash
npm install
```

## Run

```bash
npm start
```

## Access

Open your browser to:

```
http://localhost:4000
```

If you want to share the app with others, run the built-in share helper:

```bash
npm run share
```

This will start the server and open a public tunnel. The helper prints the public URL in the terminal so you can share it with others. If you want a custom subdomain, run:

```bash
node share.js my-shop-share
```

> Keep the local server and tunnel process running while others use it. If the tunnel disconnects, the helper will retry and try to restore the public URL.

## Default users

- Admin: `gultianoalthea@gmail.com` / `Theaangel02`
- Merchant: `merchant@sys.com` / `merchant123`
- Employee: `employee@sys.com` / `employee123`

## Features

- Role-based login and authentication
- Dashboard summary of stock, sales, expenses, profit, deliveries
- Inventory add/edit/delete and stock in/out
- Merchant/admin registration and network view
- Delivery tracking and status updates
- Sales and expenses recording
- CSV export of inventory report
- PDF export of inventory report from the browser

## Deploy as a static app

The folder is already ready for static deployment with Netlify and Vercel.

### Netlify

1. Go to https://app.netlify.com/drop
2. Drag and drop the entire `inventory-system` folder.
3. Netlify will deploy the app and give you a public URL.
4. The included `netlify.toml` ensures the app routes all pages to `index.html`.

If you prefer GitHub-based deployment:

1. Push the `inventory-system` folder to a GitHub repository.
2. In Netlify, connect your GitHub repo.
3. Set the publish directory to the repo root (or `inventory-system` if the project is in a subfolder).
4. Deploy and share the generated URL.

### Vercel

1. Go to https://vercel.com/new
2. Import your GitHub repository containing the `inventory-system` folder.
3. Vercel will detect `vercel.json` and deploy the app as a static site.
4. Use the provided `https://<project>.vercel.app` URL to share.

### Custom domain

- Use a subdomain like `inventory.yourschool.edu`.
- Add the domain in the Netlify or Vercel dashboard and follow their DNS instructions.

## Notes

This system uses in-memory arrays so data resets when the server restarts. It is designed to be upgradeable to MongoDB/MySQL later.

## How it was made (simple)

- I wrote a small web server using Node.js and Express. That server keeps data in memory (like sticky notes) and talks to the browser.
- The front page is a single `index.html` file with styles and JavaScript that calls the server to get and change data.
- There are three kinds of users: admin, merchant, and employee. Admins can manage others.
- Products, deliveries, sales and expenses are stored in arrays — they reset when the server restarts.
- To try it: start the server, open the web page, and use the forms. The app talks to the server using simple HTTP calls.

Think of it like this: the server is a helpful librarian who remembers the lists, and the web page is a clipboard and pen where you can add, change, and view those lists.
