const express = require('express');
const stripe = require('stripe')('sk_test_51SH5XVDDhIHq1hVmrxtUIdEYVDldZB6DwlbRXAbkgyv3i3C2cdiaVxu8sCOdiecVJ4rTUgi7wiJaU3d70rHvrocf00c8DW37vg'); // Replace with your actual secret key
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/create-checkout-session', async (req, res) => {
  const { cart } = req.body;

  const line_items = cart.map(item => ({
    price_data: {
      currency: 'usd',
      product_data: {
        name: item.name,
      },
      unit_amount: item.price * 100,
    },
    quantity: item.quantity,
  }));

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items,
    mode: 'payment',
    success_url: 'http://localhost:5173/success',
    cancel_url: 'http://localhost:5173/cancel',
  });

  res.json({ url: session.url });
});

app.listen(4242, () => console.log('Server running on port 4242'));