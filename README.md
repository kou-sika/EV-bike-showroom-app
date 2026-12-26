# JK EV Bike Showroom: full system

Laravel API + MySQL (backend) and React (frontend), including the customer landing page.

## What is inside
- **Landing page** (`/`): grey scooter-style hero, every EV type, model cards with photos and prices, test ride form, contact
- **Admin**: dashboard (stock, value, sales, profit, GST, by type and model), models with photos, stock by chassis number, bills and quotes, test rides, shop details and staff logins
- **Sales person**: available vehicles with photos, new bill or quote, own bills, test rides
- **Billing**: Tax invoice, Quotation (convert to invoice later), Accessories bill, Cash or Finance/EMI, PDF download
- **Vehicle types**: Scooter, Motorcycle, E-cycle, Auto, Car, Goods vehicle, Bus

## Setup
You need PHP 8.2+, Composer, MySQL, Node 18+.

### 1. Backend
```
cd backend
bash setup.sh          # creates backend/laravel, copies files, installs Sanctum + dompdf
```
Create a MySQL database called `jk_ev`, then edit `backend/laravel/.env`:
```
DB_CONNECTION=mysql
DB_DATABASE=jk_ev
DB_USERNAME=root
DB_PASSWORD=your_password
```
```
cd laravel
php artisan migrate --seed
php artisan serve        # http://localhost:8000
```

### 2. Frontend
```
cd frontend
npm install
npm run dev              # http://localhost:5173
```
Open http://localhost:5173 for the website and http://localhost:5173/login for staff.

Demo logins (change them in Shop and staff): `admin@jk.com / admin123`, `sales@jk.com / sales123`.

## First things to do
1. Log in as admin, open **Shop and staff**, enter showroom name, address, phone and **GSTIN** and **state**
2. Open **Models and photos**, delete the sample models, add your real ones with photos
3. Open **Stock**, add vehicles by chassis number
4. Log in as sales and make a test bill, then download the PDF

## Notes
- GST, EMI and totals are calculated on the server (`app/Services/Billing.php`). Same-state sale = CGST + SGST; if the customer GSTIN has a different state code, IGST.
- Sales people cannot see purchase prices, and see only their own bills.
- A vehicle can't be sold twice (checked inside a database transaction).
- Default HSN codes and 5% GST per vehicle type are starting values only. **Ask your auditor to confirm HSN, GST and the invoice format.**
- For production, serve the React `npm run build` output from a web server and set `APP_ENV=production`, `APP_DEBUG=false`, and a real database password.
