#!/usr/bin/env bash
# Run from the folder that contains this file:  bash setup.sh
set -e
if [ ! -d laravel ]; then composer create-project laravel/laravel laravel; fi
cp -r app database routes resources laravel/
cd laravel
composer require laravel/sanctum barryvdh/laravel-dompdf
# api routes file + sanctum (Laravel 11/12)
php artisan install:api --no-interaction || true
cp ../routes/api.php routes/api.php
php artisan storage:link || true
echo ""
echo "Now: create a MySQL database named jk_ev, put DB_* values in laravel/.env, then run:"
echo "  cd laravel && php artisan migrate --seed && php artisan serve"
