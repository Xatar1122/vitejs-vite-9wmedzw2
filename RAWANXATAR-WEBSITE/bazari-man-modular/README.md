# بازاڕی من

## دامەزراندن
1. `npm install`
2. فایلی `.env.example` بکە بە `.env` و نرخی ڕاستەقینەی `VITE_SUPABASE_URL` و `VITE_SUPABASE_ANON_KEY` تێدا دابنێ.
3. `npm run dev`

## پشکنین
- `npm run lint`
- `npm run build`

تێبینی: `.env` نابێت لە Git یان فایلە هاوبەشکراوەکاندا دابنرێت. بۆ Supabase، پێویستە RLS و policy ـەکانی خشتەکان بە دروستی ڕێکخرابن.

## دابەشکردنی کۆدەکان
- `src/App.jsx`: state، فەنکشنە سەرەکییەکان و ڕێکخستنی گشتی.
- `src/components/AdminDashboard.jsx`: ڕووکاری بەڕێوەبەر.
- `src/components/CustomerDashboard.jsx`: ڕووکاری کڕیار.
- `src/components/VendorDashboard.jsx`: ڕووکاری فرۆشیار.
- `src/components/CartModal.jsx`, `CheckoutModal.jsx`, `ChatView.jsx`, `ImageModal.jsx`, `SizeModal.jsx`: بەشە جیاوازەکان.

بۆ دڵنیابوونەوە لە Build، دوای دامەزراندنی پێداویستییەکان `npm run build` و `npm run lint` جێبەجێ بکە.
