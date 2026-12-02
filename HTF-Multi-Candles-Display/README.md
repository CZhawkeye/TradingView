# HTF Multi Candles Display

A TradingView indicator (Pine Script v5) that draws higher timeframe candles to the right of the current price, so you can read HTF context without switching charts.

**TradingView page:** https://www.tradingview.com/script/vX69xtuo-HTF-Multi-Candles-Display/

## Features

- Shows 1 to 8 higher timeframe candles next to the chart, including the one still forming
- Higher timeframe selectable from 1 minute to monthly
- Optional wicks, custom body, wick and border colors, adjustable candle width
- Label under each candle with its time and timeframe
- Optional vertical lines marking where each HTF candle opened
- Adjustable distance from the right edge of the chart

## Use cases

- Multi-timeframe analysis: key levels, trend and reversal areas on one chart
- Power of Three (accumulation, manipulation, distribution) inside the HTF range
- Turtle Soup: false breakouts of HTF highs and lows
- Candle Range Theory (CRT): reactions at HTF candle extremes
- ICT price delivery (PD) arrays on higher timeframe candles
- HTF candles as support and resistance for entries, exits and stops

## Settings

| Input | Default | Options |
| --- | --- | --- |
| Higher Timeframe | `D` | 1, 2, 3, 4, 5, 6, 10, 15, 30, 45, 60, 90, 120, 180, 240, D, 2D, W, 2W, M |
| Number of Candles to Display | 1 | 1 to 8 |
| Offset from Right Edge | 11 | 11 to 100 bars |
| Show Wicks | on | on / off |
| Bull Candle Color | green | any color |
| Bear Candle Color | black | any color |
| Candle Width | 4 | 4, 6, 8, 10 |
| Wick Color | gray | any color |
| Candle Border Color | dark gray | any color |
| Show Vertical Lines | on | on / off |
| Vertical Line Color | semi-transparent gray | any color |
| Vertical Line Width | 1 | 1 to 5 |
| Vertical Line Style | Dashed | Solid, Dashed, Dotted |
| Time Label Font Size | Small | Tiny, Small, Normal, Large, Huge |

## Time labels

| Higher timeframe | Label shows |
| --- | --- |
| Intraday | Opening time (HH:MM, New York time) |
| D, 2D, W, 2W | Day of week of the candle's opening time (New York time) |
| M | Month name |

## Installation

1. Open the Pine Editor in TradingView.
2. Paste the contents of [`HTF_Multi_Candles_Display.pine`](HTF_Multi_Candles_Display.pine).
3. Click **Add to chart**.

Candles are drawn only when the chart timeframe is lower than or equal to the selected higher timeframe.

## Changelog

- **2024-10-14:** minor changes
- **2024-10-13:** more higher timeframe options (from 1m); up to 8 candles instead of 5
- **2024-08:** first release

## License

The script is licensed under the [Mozilla Public License 2.0](https://mozilla.org/MPL/2.0/). © CZtrading1976

## Disclaimer

For educational purposes only. This is not financial advice.
