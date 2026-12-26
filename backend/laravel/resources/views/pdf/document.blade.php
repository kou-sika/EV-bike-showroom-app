<!doctype html>
<html><head><meta charset="utf-8">
<style>
 body{font-family:DejaVu Sans,sans-serif;font-size:10px;color:#111}
 h1{font-size:18px;margin:0} .muted{color:#555}
 table{width:100%;border-collapse:collapse} th,td{border:1px solid #999;padding:5px;vertical-align:top}
 th{background:#e9e9eb;text-align:left} .r{text-align:right} .noborder td{border:0;padding:2px 0}
 .title{font-size:14px;font-weight:bold;letter-spacing:1px;text-align:right}
 .box{border:1px solid #999;padding:6px;margin-top:8px}
</style></head><body>
<table class="noborder"><tr>
 <td style="width:60%"><h1>{{ $shop['shop_name'] }}</h1>
   <div class="muted">{{ $shop['address'] }}<br>Phone: {{ $shop['phone'] }} @if($shop['email']) | {{ $shop['email'] }} @endif<br>
   @if($shop['gstin'])GSTIN: {{ $shop['gstin'] }}@endif</div></td>
 <td><div class="title">{{ $title }}</div>
   <div style="text-align:right">No: <b>{{ $d->number }}</b><br>Date: {{ $d->doc_date->format('d-m-Y') }}</div></td>
</tr></table>

<div class="box"><b>Customer:</b> {{ $d->customer_name }} &nbsp; | &nbsp; Phone: {{ $d->phone }}<br>
 @if($d->address)Address: {{ $d->address }}<br>@endif
 @if($d->customer_gstin)Customer GSTIN: {{ $d->customer_gstin }}@endif</div>

<table style="margin-top:8px">
 <tr><th>#</th><th>Description</th><th>HSN</th><th class="r">Qty</th><th class="r">Rate</th><th class="r">Disc.</th><th class="r">Taxable</th><th class="r">GST %</th><th class="r">Amount</th></tr>
 @foreach($d->items as $i => $it)
 <tr><td>{{ $i+1 }}</td><td>{{ $it['description'] }}</td><td>{{ $it['hsn'] }}</td><td class="r">{{ $it['qty'] }}</td>
  <td class="r">{{ number_format($it['rate'],2) }}</td><td class="r">{{ number_format($it['discount'],2) }}</td>
  <td class="r">{{ number_format($it['taxable'],2) }}</td><td class="r">{{ rtrim(rtrim(number_format($it['gst_rate'],2),'0'),'.') }}</td>
  <td class="r">{{ number_format($it['amount'],2) }}</td></tr>
 @endforeach
</table>

<table class="noborder" style="margin-top:8px"><tr><td style="width:55%"></td><td>
 <table>
  <tr><td>Taxable value</td><td class="r">{{ number_format($d->taxable,2) }}</td></tr>
  @if($intra)
  <tr><td>CGST</td><td class="r">{{ number_format($d->cgst,2) }}</td></tr>
  <tr><td>SGST</td><td class="r">{{ number_format($d->sgst,2) }}</td></tr>
  @else
  <tr><td>IGST</td><td class="r">{{ number_format($d->igst,2) }}</td></tr>
  @endif
  <tr><td>Round off</td><td class="r">{{ number_format($d->total - ($d->taxable+$d->cgst+$d->sgst+$d->igst),2) }}</td></tr>
  <tr><th>Grand total (₹)</th><th class="r">{{ number_format($d->total,2) }}</th></tr>
 </table></td></tr></table>
<p><b>In words:</b> Rupees {{ $words }} only.</p>

<div class="box"><b>Payment:</b> {{ $d->payment_mode === 'finance' ? 'Finance / EMI' : 'Cash / Full payment' }}
 @if($d->payment_mode === 'finance')<br>
 Bank: {{ $d->bank ?: '-' }} | Down payment: ₹{{ number_format($d->down_payment ?? 0,2) }} | Loan: ₹{{ number_format($d->loan_amount ?? 0,2) }}<br>
 Interest: {{ $d->interest_rate ?? 0 }}% p.a. | Tenure: {{ $d->tenure_months }} months | <b>EMI: ₹{{ number_format($d->emi ?? 0,2) }} / month</b>
 <div class="muted">EMI shown is an estimate. The bank's final terms apply.</div>@endif</div>

<div class="box"><b>Terms</b><br>{!! nl2br(e($shop['terms'])) !!}</div>
<table class="noborder" style="margin-top:30px"><tr><td>Customer signature</td>
 <td class="r">For {{ $shop['shop_name'] }}<br><br>Authorised signatory</td></tr></table>
@if($d->doc_type==='quotation')<p class="muted">This quotation is not a tax invoice. Stock is not reserved.</p>@endif
</body></html>
