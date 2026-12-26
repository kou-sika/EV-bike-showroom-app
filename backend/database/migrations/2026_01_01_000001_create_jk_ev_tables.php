<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $t) {
            $t->string('role', 20)->default('sales')->after('email'); // admin | sales
            $t->string('phone', 20)->nullable()->after('role');
        });

        // One row per model + colour (this is where the photo lives)
        Schema::create('vehicle_models', function (Blueprint $t) {
            $t->id();
            $t->string('type', 30);            // scooter, motorcycle, e-cycle, auto, car, goods, bus
            $t->string('brand');
            $t->string('name');
            $t->string('color')->nullable();
            $t->string('hsn', 10)->default('8711');
            $t->decimal('gst_rate', 5, 2)->default(5);
            $t->decimal('selling_price', 12, 2);          // before GST
            $t->unsignedInteger('range_km')->nullable();
            $t->unsignedInteger('top_speed')->nullable();
            $t->string('battery')->nullable();
            $t->string('image_path')->nullable();
            $t->boolean('show_on_website')->default(true);
            $t->timestamps();
        });

        // One row per physical vehicle (chassis number)
        Schema::create('vehicles', function (Blueprint $t) {
            $t->id();
            $t->foreignId('vehicle_model_id')->constrained('vehicle_models')->cascadeOnDelete();
            $t->string('chassis_no')->unique();
            $t->string('motor_no')->nullable();
            $t->string('battery_no')->nullable();
            $t->decimal('purchase_price', 12, 2);         // before GST (admin only)
            $t->date('received_on')->nullable();
            $t->string('status', 20)->default('available'); // available | sold
            $t->timestamps();
        });

        // Quotation, tax invoice and accessories bill share this table
        Schema::create('documents', function (Blueprint $t) {
            $t->id();
            $t->string('doc_type', 20);                   // quotation | invoice | accessories
            $t->string('number')->unique();
            $t->date('doc_date');
            $t->string('customer_name');
            $t->string('phone', 20);
            $t->text('address')->nullable();
            $t->string('customer_gstin', 20)->nullable();
            $t->foreignId('vehicle_id')->nullable()->constrained('vehicles')->nullOnDelete();
            $t->foreignId('created_by')->constrained('users');
            $t->json('items');
            $t->decimal('taxable', 12, 2)->default(0);
            $t->decimal('cgst', 12, 2)->default(0);
            $t->decimal('sgst', 12, 2)->default(0);
            $t->decimal('igst', 12, 2)->default(0);
            $t->decimal('total', 12, 2)->default(0);
            $t->string('payment_mode', 20)->default('cash'); // cash | finance
            $t->string('bank')->nullable();
            $t->decimal('down_payment', 12, 2)->nullable();
            $t->decimal('loan_amount', 12, 2)->nullable();
            $t->decimal('interest_rate', 5, 2)->nullable();
            $t->unsignedInteger('tenure_months')->nullable();
            $t->decimal('emi', 12, 2)->nullable();
            $t->string('status', 20)->default('open');    // open | converted | cancelled
            $t->timestamps();
        });

        Schema::create('test_rides', function (Blueprint $t) {
            $t->id();
            $t->string('name');
            $t->string('phone', 20);
            $t->foreignId('vehicle_model_id')->nullable()->constrained('vehicle_models')->nullOnDelete();
            $t->date('preferred_date')->nullable();
            $t->string('status', 20)->default('new');     // new | contacted | done
            $t->timestamps();
        });

        Schema::create('settings', function (Blueprint $t) {
            $t->string('key')->primary();
            $t->text('value')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('settings');
        Schema::dropIfExists('test_rides');
        Schema::dropIfExists('documents');
        Schema::dropIfExists('vehicles');
        Schema::dropIfExists('vehicle_models');
        Schema::table('users', fn (Blueprint $t) => $t->dropColumn(['role', 'phone']));
    }
};
