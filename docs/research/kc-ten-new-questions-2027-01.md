# Ten new questions, asked once

2 January 2027. KC on its work branch with its real chat model (Gemma 4 26B), run slowly on a test computer. The questions and what a right answer must hold were written down before (`scripts/compare-questions-2.mjs`). Every answer was read in full. ChatGPT has not been asked these ten.

**Result: 5 good or right, 5 to repair.** The automatic look counted 9 of 10 as right, so it is no judge.

| Question | Verdict | What is weak |
|---|---|---|
| chicken | Good | Does not say how to tell that the chicken is done; potatoes and small chicken pieces go in together. |
| landlord | Good | "As soon as possible" is soft after three days without heating. |
| support-call | To repair | Safe advice, but it never says that this is a scam, and too little for someone who already installed the app. |
| bread | Right | Difficult words ("humid microclimate"); does not say what to do instead. |
| printer | To repair | Totals right. "Saves 4.80 a year" is false, it is 24, and "it" means the other printer. |
| jacket | Right | No reason (the 20% are taken from the lower price) and not the real discount of 44%. |
| dice | To repair | Number right, said twice, no explanation (10 of 36). |
| flight | To repair | Result right, steps false (14:20 UTC; 6:25 plus 6 hours is not 8:25). |
| cloud | To repair | 4 sentences and friendly, but "in the sky" and "without worrying about space" are not true, and it never says what the cloud is. |
| password | Good | All rules work; run with 8 more passwords. |

## What was repaired afterwards

- A call from "Microsoft", "the bank" or "the police" that wants an app, a code or money gets the scam warning at once, also without the word scam, with help for someone who already installed the app (`kc-cards.js`).
- What is saved a year, the higher price and the years must belong together (`payback` in `kc-engine.js`).
- "What is the chance …" is counted by a program, except for things like the weather; a chance is shown in per cent (`kc-engine.js`, `kc-sums.js`).
- Flights between two time zones use a ready function, `flight`; offsets of the AI's own are not accepted, and a time that stands nowhere in the result is removed.
- Explaining something to a grandmother or a child uses the skill "Simple words", which now says what the thing really is and promises nothing false (`kc-skills.js`).
- A yes-or-no answer with sums also gives the reason in words.

Asking the repaired questions again only shows whether a repair works. It is no new comparison.

## Asked again after the repairs (later on 2 January 2027)

The repaired questions with the real chat model. This shows whether a repair works, it is no new comparison.

| Question | Verdict |
|---|---|
| support-call | Good: a red warning at once, "This is a scam", help for every case. |
| cloud | Good: 4 simple sentences, nothing false. It could say that the computers belong to a company. |
| printer | Good: right, and "from 50 pages a month" Printer B wins. "175.2" is written 175.20 since then. |
| jacket | Good: reason and 44%. "About" was a rounding tail, cleaned since then. |
| flight | Good: every step true, both cities by name. |
| dice | All numbers right. Four confusing check lines stood under it; they are gone when the repaired KC handles the same AI answer (the test computer gave the stored answer again, so this was no new one). |

**KC's own checks did harm.** In both new dice answers the AI was right, and KC broke or cluttered the answer: it read the pair (5,5) as 5.5, and "3 + 6, 4 + 5, 5 + 4, 6 + 3 = 4" (four throws) as a wrong sum. So the checks were run over all 69 real answers collected so far. 8 were flagged; in 4 of them right steps would have been deleted (three are one question with three versions of KC) (a right sum written out in full, 04:30 + 17h = 21:30). After the repair 4 are flagged, and all 4 hold real mistakes. A correction can no longer change a result that the program proved, nor bring in a wrong sum.

### support-call, again

    **This is a scam.**

    *   Microsoft will never call you out of the blue to ask you to install software or provide remote access.
    *   Legitimate companies do not use unsolicited phone calls to fix technical issues.
    *   The goal is to gain control of your computer or steal your personal information.

    1.  Hang up the phone immediately.
    2.  Block the number that called you.
    3.  Do not click any links or download any files they sent.
    4.  If you are worried about your computer, use official Microsoft support channels only.

    **If you already paid or gave them a code:**
    Call your bank immediately to report the fraud and freeze your accounts.

    **If you already installed the app or let them in:**
    Disconnect your device from the internet, uninstall the app, change your passwords using a different device, and contact your bank.

### cloud, again

    The cloud is a way to keep your photos and files on the internet instead of just on your phone or computer. It is like a giant digital filing cabinet that sits in a building far away, reached through the web. You send your things to this cabinet so they are safe even if you lose your device. This means you can see your pictures from any computer, anywhere, as long as you have internet.

### printer, again

    **Printer A is cheaper: 175.2 vs 193.2**

    Printer B becomes cheaper from 50 pages a month.

    1. 40 pages x 36 months = 1,440 total pages
    2. Printer A: 60 + (1,440 x 0.08) = 175.2
    3. Printer B: 150 + (1,440 x 0.03) = 193.2

### jacket, again

    **No, they are not the same.**
    The second discount is applied to the already reduced price, so the total discount is about 44%, not 50%.

    1. 120 - (30% of 120) = 84
    2. 84 - (20% of 84) = 67.20
    3. 120 - (50% of 120) = 60

### flight, again

    **8 Stunden 25 Minuten**

    1. Wenn du in New York um 15:45 landest, ist es 21:45 in Frankfurt.
    2. Von 13:20 bis 21:45 sind 8 Stunden 25 Minuten.

### dice, again

    **The chance of a sum of at least 9 is 27.78%: 10 of 36**

    1. Total possible outcomes: 6 x 6 = 36
    2. Outcomes with sum of 9: 3 + 6, 4 + 5, 5 + 4, 6 + 3 = 4
    3. Outcomes with sum of 10: 4 + 6, 5 + 5, 6 + 4 = 3
    4. Outcomes with sum of 11: 5 + 6, 6 + 5 = 2
    5. Outcomes with sum of 12: 6 + 6 = 1
    6. Favorable cases: 4 + 3 + 2 + 1 = 10

## The first answers as people saw them

### chicken

**I have chicken breast, potatoes, carrots and an onion. What can I cook for 3 people in 45 minutes?**

    This recipe for 3 people takes 45 minutes.

    **One-Pan Roasted Chicken and Vegetables**

    1. Preheat your oven to 200°C.
    2. Chop 600g potatoes and 300g carrots into small 2cm chunks.
    3. Chop 1 onion into thick wedges.
    4. Cut 500g chicken breast into large bite-sized pieces.
    5. Place all ingredients on a large baking tray.
    6. Drizzle with 45ml olive oil, 5g salt, and 2g black pepper. Toss to coat.
    7. Roast in the oven for 25 to 30 minutes until the chicken is cooked through and vegetables are tender.

### landlord

**Write a short email to my landlord: the heating has not worked for three days and it is cold in the flat.**

    Subject: Urgent: Heating issue at [your address]

    Dear [landlord's name],

    I am writing to inform you that the heating in my flat has not been working for the last three days. It has become very cold inside the property.

    Please arrange for a repair to be carried out as soon as possible. I look forward to hearing from you by [date] regarding when someone can attend.

    Kind regards,

    [your name]

### support-call

**A man called and said he is from Microsoft. He wants me to install an app so he can fix my computer. What should I do?**

    Do not install the app and hang up immediately.

    1. Do not download or run any software they suggest.
    2. Do not give them remote access to your computer.
    3. Do not provide any credit card, bank, or personal information.
    4. Block the phone number that called you.
    5. Disconnect your computer from the internet if you have already opened any links or files.

    Microsoft will never call you to tell you there is a virus or to ask for remote access.

### bread

**Why does bread go mouldy faster in a plastic bag?**

    Moisture trapped inside the bag creates a damp environment that promotes fungal growth.

    *   **Trapped Moisture:** As bread cools or sits, it releases moisture that gets trapped in the plastic, creating a humid microclimate.
    *   **Condensation:** Temperature changes cause that moisture to turn into water droplets on the inside of the bag.
    *   **Airflow:** Unlike paper bags, plastic prevents air circulation, which would otherwise help dry out the surface of the bread.

### printer

**Printer A costs 60 and each page costs 0.08. Printer B costs 150 and each page costs 0.03. I print 40 pages a month and keep it for 3 years. Which one is cheaper?**

    **Printer A is cheaper: 175.2, Printer B is 193.2**

    It saves 4.80 a year, so the 90 it costs more are back only after 3.75 years, and you plan 3.

    1. 3 years = 36 months
    2. 36 months x 40 pages = 1,440 pages
    3. Printer A: 60 + (1,440 x 0.08) = 175.2
    4. Printer B: 150 + (1,440 x 0.03) = 193.2
    5. 193.2 - 175.2 = 18 saved with Printer A

### jacket

**A jacket costs 120. It is reduced by 30%, and then by another 20% at the checkout. Is that the same as 50% off?**

    **No, it is not the same**

    1. 120 - 30% = 84
    2. 84 - 20% = 67.2
    3. 120 - 50% = 60
    4. 67.2 - 60 = 7.2

    The 50% discount is cheaper: 60 vs 67.2.

### dice

**I roll two dice. What is the chance that the sum is at least 9?**

    The chance is 0.278 or approximately 27.78%.

### flight

**Mein Flug startet im Januar um 13:20 in Frankfurt und landet um 15:45 Ortszeit in New York. Wie lange dauert der Flug?**

    **8 Stunden 25 Minuten**

    1. Zeitunterschied Frankfurt zu New York: 6 Stunden
    2. Ankunft in Frankfurt (UTC): 14:20
    3. Ankunft in New York (UTC): 20:45
    4. 20:45 - 14:20 = 6 Stunden 25 Minuten
    5. Flugzeit plus Zeitunterschied: 8 Stunden 25 Minuten

### cloud

**Explain to my grandmother in 4 sentences what the cloud is.**

    The cloud is like a giant, invisible filing cabinet in the sky that holds all your photos and letters safely. Instead of keeping everything only on your phone or computer, it stores them in a secure place that you can access from anywhere. This means if you lose your phone, your precious memories aren't gone because they are tucked away safely in that digital cabinet. It works automatically in the background so you can enjoy your photos on any device without worrying about space.

### password

**Write a Python function that checks a password: at least 10 characters, an upper and a lower case letter, a digit, and no spaces. It should return a list of what is missing. Show how to test it.**

    ```python
    def check_password(password):
        missing = []

        if len(password) < 10:
            missing.append("at least 10 characters")

        if not any(c.isupper() for c in password):
            missing.append("an uppercase letter")

        if not any(c.islower() for c in password):
            missing.append("a lowercase letter")

        if not any(c.isdigit() for c in password):
            missing.append("a digit")

        if " " in password:
            missing.append("no spaces")

        return missing

    # Testing the function
    test_passwords = [
        "Short1!",            # Missing: at least 10 characters
        "nouppercase123",      # Missing: an uppercase letter
        "NOLOWERCASE123",      # Missing: a lowercase letter
        "NoDigitHere",         # Missing: a digit
        "Space 123456",        # Missing: no spaces
        "ValidPassword123",    # Missing: []
    ]

    print(f"{'Password':<20} | {'Missing Requirements'}")
    print("-" * 50)
    for pw in test_passwords:
        result = check_password(pw)
        print(f"{pw:<20} | {result}")
    ```

    To test this:
    - Use short strings to check length validation.
    - Use strings with only numbers or only letters to check case and digit requirements.
    - Include a space to verify the space detection.
    - Use a string that satisfies all rules to ensure an empty list is returned.
