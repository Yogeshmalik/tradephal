// Shared by the React UI and static HTML build. No private data or API calls.
export const routeOverview = {
  "/": [
    "Indian stock profit and loss calculator",
    "Find out how much you would actually make or lose when selling shares you own. Enter the number of shares, what you paid per share, the selling price, broker and exchange. TradePhal estimates the buying and selling fees, tax and final profit or loss. The break-even price tells you roughly what you need to sell at to recover your total cost.",
  ],
  "/target-profit": [
    "Calculate a target selling price",
    "Start with the shares you own, their purchase price and the profit you want to keep. Enter your goal in rupees or as a percentage of the total purchase cost, including buying fees. TradePhal estimates the selling price per share needed after fees and tax. It is a planning estimate, not a prediction of the market price.",
  ],
  "/maximum-buy-price": [
    "Calculate a maximum buying price",
    "If you already have a possible selling price in mind, use this tool to estimate how much you could pay per share and still meet your chosen return after fees and tax. Enter the quantity, expected selling price and desired return. The future selling price is your own assumption, not a recommendation or guarantee.",
  ],
  "/trade-planning": [
    "Plan equity delivery sales",
    "Bought the same stock at different prices and dates? Enter the remaining purchase lots in one demat account. TradePhal uses FIFO, meaning the shares credited first are counted as sold first, and estimates the cost and tax of the shares being sold. Other planning modes let you explore quantities, prices, holding dates and separate annual tax estimates.",
  ],
  "/sell-or-wait": [
    "Compare selling today with a future date",
    "Compare an estimated sale now with a sale on a later date using prices you enter yourself. The holding period can affect capital gains tax, but a change in the market price or your annual tax situation can change the outcome. The tool shows possible outcomes; it cannot tell you when to sell or predict the future price.",
  ],
  "/compare": [
    "Compare Indian brokers and exchange charges",
    "See how much the same delivery trade could cost with different supported brokers and exchanges. Enter the trade once and compare estimated brokerage, government and exchange charges, demat fees and net profit. Account maintenance and transfer fees are listed separately where available. A cheaper estimate is not a recommendation; check the actual broker plan and stock category.",
  ],
  "/how-it-works": [
    "Understand equity delivery costs",
    "Learn what happens to your money from buying shares to selling them and setting aside tax. The guide explains each fee, who charges it and when it applies. Try the worked example to understand the difference between the amount you receive from your broker and the profit you actually keep.",
  ],
  "/faq": [
    "Common questions about stock trading charges",
    "Find simple answers to common questions: why fees apply even with zero brokerage, how holding time affects tax, which shares count as sold first, and when money may be available to withdraw. The answers explain how these estimates work and link to official references for more detail.",
  ],
  "/sources": [
    "Financial rules and reference sources",
    "See the government, exchange and broker references behind the estimates, including which rule dates are configured and when individual sources were reviewed. A review date means that particular reference was checked, not that every account or trade is covered. Use the original sources and your broker statement to confirm charges and tax.",
  ],
  "/privacy": [
    "Your calculation data and preferences",
    "Your trade details are sent to TradePhal's calculation service when you calculate. You do not need an account or broker login. If you choose to remember your trade inputs, selected fields stay in this browser. The privacy notice explains what is processed, what stays on your device and how to remove saved preferences.",
  ],
  "/terms": [
    "Scope and limitations",
    "TradePhal is an independent estimation tool for Indian listed-company equity delivery trades. It helps you understand possible costs and net outcomes, but it does not trade for you, recommend investments or produce a complete tax return. Read the limitations and confirm important amounts against applicable official rules and your broker's actual charges.",
  ],
  "/brand": [
    "TradePhal brand identity",
    "TradePhal combines Trade with Phal, meaning outcome or result. Know the outcome before you trade. Download the official vector logos, app icons, colour palette, typography guidance and printable brand guidelines.",
  ],
};
export const primaryLinks = [
  ["/", "Stock Sale"],
  ["/target-profit", "Target Profit"],
  ["/maximum-buy-price", "Maximum Buy"],
  ["/trade-planning", "Trade Planning"],
  ["/compare", "Compare"],
  ["/how-it-works", "How It Works"],
  ["/faq", "FAQs"],
];
export const footerLinks = [
  ["/sell-or-wait", "Sell Today or Wait"],
  ["/how-it-works", "How It Works"],
  ["/faq", "FAQs"],
  ["/sources", "Sources & Rules"],
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
  ["/brand", "Brand"],
];
