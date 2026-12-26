<?php
namespace App\Services;

/** All money maths lives here, on the server, so the browser cannot change amounts. */
class Billing
{
    /** @param array $items [{description,hsn,qty,rate,discount,gst_rate,vehicle_id?}] */
    public static function totals(array $items, bool $sameState): array
    {
        $lines = [];
        $taxable = $cgst = $sgst = $igst = 0;
        foreach ($items as $i) {
            $qty = max(1, (int) ($i['qty'] ?? 1));
            $rate = round((float) $i['rate'], 2);
            $disc = min(round((float) ($i['discount'] ?? 0), 2), $rate * $qty);
            $gstRate = (float) ($i['gst_rate'] ?? 0);
            $base = round($rate * $qty - $disc, 2);
            $tax = round($base * $gstRate / 100, 2);
            $half = round($tax / 2, 2);
            $line = [
                'description' => $i['description'], 'hsn' => $i['hsn'] ?? '', 'qty' => $qty,
                'rate' => $rate, 'discount' => $disc, 'gst_rate' => $gstRate,
                'taxable' => $base, 'tax' => $tax,
                'amount' => round($base + $tax, 2),
            ];
            $taxable += $base;
            if ($sameState) { $cgst += $half; $sgst += $tax - $half; } else { $igst += $tax; }
            $lines[] = $line;
        }
        $sum = $taxable + $cgst + $sgst + $igst;
        return [
            'items' => $lines,
            'taxable' => round($taxable, 2), 'cgst' => round($cgst, 2),
            'sgst' => round($sgst, 2), 'igst' => round($igst, 2),
            'total' => round($sum, 0), // rounded to whole rupee
            'round_off' => round(round($sum, 0) - $sum, 2),
        ];
    }

    /** Standard reducing-balance EMI. */
    public static function emi(float $loan, float $annualRate, int $months): float
    {
        if ($loan <= 0 || $months <= 0) return 0;
        $r = $annualRate / 12 / 100;
        if ($r == 0) return round($loan / $months, 2);
        $f = pow(1 + $r, $months);
        return round($loan * $r * $f / ($f - 1), 2);
    }

    public static function inWords(float $n): string
    {
        $n = (int) round($n);
        if ($n === 0) return 'Zero';
        $a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
        $b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
        $two = fn ($x) => $x < 20 ? $a[$x] : trim($b[intdiv($x, 10)] . ' ' . $a[$x % 10]);
        $three = fn ($x) => trim(($x >= 100 ? $a[intdiv($x, 100)] . ' Hundred ' : '') . ($x % 100 ? $two($x % 100) : ''));
        $out = '';
        foreach ([[10000000, 'Crore'], [100000, 'Lakh'], [1000, 'Thousand']] as [$d, $name]) {
            if ($n >= $d) { $out .= $three(intdiv($n, $d)) . " $name "; $n %= $d; }
        }
        if ($n) $out .= $three($n);
        return trim($out);
    }
}
