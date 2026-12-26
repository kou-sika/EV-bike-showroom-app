<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('test_rides', function (Blueprint $t) {
            $t->string('kind', 20)->default('test_ride')->after('phone'); // test_ride | enquiry
            $t->string('payment', 20)->nullable()->after('kind');         // cash | emi
            $t->string('note', 300)->nullable()->after('payment');
        });
    }

    public function down(): void
    {
        Schema::table('test_rides', fn (Blueprint $t) => $t->dropColumn(['kind', 'payment', 'note']));
    }
};