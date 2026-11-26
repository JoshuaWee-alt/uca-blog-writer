# Scout lanes (news sweep)

Three background agents (general-purpose), launched in one message. Fill `<window>` (Mon-Sun before the edition,
plus any extra days for a late edition) and `<carried threads>` from the previous edition. Each lane returns max
~700-800 words; nothing raw comes back into the main context. Worked well on 25 Nov 2026 (23 Nov edition).

Shared brief, put at the top of each lane:

> You are a news scout for a weekly business newsletter for foreign founders and owners doing business in Vietnam
> ("Vietnam Business News: Week in Review"). Today is <date>. Window: <window>.
> Use web search (standard mode first, several queries per turn) and open pages to verify.
> Sources: Vietnam News, VnExpress International, VnEconomy, VietnamPlus, The Investor, Tuoi Tre News,
> baochinhphu.vn, Reuters, Bloomberg, CNBC, AP, The Straits Times, Nikkei. BANNED: vietnam.vn (aggregator) and
> consulting, law-firm and recruiter blogs (competitors). Beware of old laws reposted as new (check number and year).
> Allegations stay allegations, with the subject's response.
> Return: 1) top 4-6 stories ranked by impact on foreign-owned SMEs in Vietnam, each with a headline, date, 3-6 facts
> with exact figures, instrument numbers and effective dates, the exact URL you opened for each fact (say if
> bot-walled) and its publish date, and one line on why it matters; 2) anything big in the extra days; 3) a short
> "checked, nothing found / unverified" list. Never invent URLs or figures.

Lane 1, **policy and regulation**: National Assembly votes and laws passed (session close dates), decrees and
circulars with effective dates, tax (VAT, CIT, PIT, e-commerce, household business), Investment and Enterprise Law,
work permits and visas, minimum wage, State Bank policy, land, data protection, digital rules, HCMC and Hanoi policy.

Lane 2, **international, markets, trade, tech**: the carried threads, US weekly closes (S&P 500, Nasdaq, Dow), Fed and
inflation, dollar index and USD/JPY, Brent weekly close, US-Vietnam trade deal and Section 301 probes, tariffs,
transshipment and export controls, ASEAN/APEC/G20 outcomes, any global company story with a Vietnam link. Ask for a
weekly closes table with URLs.

Lane 3, **Vietnam economy, investment, energy, infrastructure**: big FDI approvals and deals, VN-Index weekly close and
foreign net flows, dong rate, the Thursday petrol price adjustment (date, RON95/E5/diesel), power tariffs and the power
plan, airports, ports, rail, expressways, HCMC and Hanoi economy, macro data releases, disasters that hit supply chains.
