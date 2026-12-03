# General Tips — Restaurant (clickable prototype)

Mobile prototype of the Choice "Leave a tip" page for a restaurant. Fake data, no payment.
Design: Figma 0_Menu-Public, frame 25669:22082.

The success screen opens without a payment at `#thanks`. A temporary panel on top picks the
animation (1–4), replays it and previews reduced motion. The pick is saved for the next visit.

    npm install
    npm run dev      # local, also on the phone in the same Wi-Fi
    npm run build    # static site in dist/
