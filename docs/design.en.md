# Designing a screen

Read this before you build a screen with um-love-ui. It is written for people, and for AI that writes screens.

Components are raw material. How you put them together depends on who uses the screen and what it is about. **The samples and demos are answers for their own subjects, so they are not answers for yours.** A screen that copies a layout is wrong, even if it works.

## Rules

1. Before you choose a shape, write down who uses the screen, what they decide, and how many items there are.
2. Compare at least two ideas with different layouts before you choose. A change of color or spacing is not another idea.
3. Give every decision both a **functional reason** and a **visual reason**. If you can only give one, it isn’t decided yet.
4. “The sample had it”, “it’s common” and “it’s easy to read” are not reasons. Say who, what, how much and why.
5. Don’t apply one approach to every screen. Decide how things close and what the list looks like for each screen.
6. When it’s built, take screenshots and look at them. Don’t say it’s done without looking.
7. Don’t write anything you haven’t checked as if it were a fact. Write “Unconfirmed” for what you don’t know, and “Not looked at yet” if you haven’t looked. `check` doesn’t fail on these. It lists them as still open.

## How to work

```sh
npx um-love-ui design --lang en                  # Show this document
npx um-love-ui design parts --lang en            # Show when to use each component
npx um-love-ui design new src/Loan.tsx --lang en # Create a design record (Loan.design.md). Fill it in, then write the screen
npx um-love-ui design check src --lang en        # Find gaps in the record, choices without reasons, and copied samples
```

Add `check` to your app’s checks, next to linting and type checking.

### 1. Start from the people who use it

Answer these questions in the words of your subject. If you can’t, ask whoever requested the screen. If you can’t ask, write “Unconfirmed”, assume something for now, and say so in your report.

- Who uses it, and in what situation? (Someone is waiting at the counter. They look once every morning. One hand is busy.)
- What do they decide by looking at this screen? What do they do next?
- How many times a day do they use it? What do they do most often?
- How many items are there when it’s empty, on a typical day, and at the most?
- What happens if they make a mistake? Can it be undone?

### 2. Choose one focus

Choose one thing to see first when the screen opens. The answer isn’t always a list.

| What people do | What tends to be the focus | What the list is for |
| --- | --- | --- |
| Finish the one item in front of them | That item, and the action that decides it | Only the number left. Don’t show a list |
| Bring up one item whose name or number they know | The input, and the item it finds | Only when there are two or more matches |
| Look for items that meet some conditions | The list and its filters | It is the focus |
| Find delays and uneven load | The amounts to compare, placed by time, person or place | The contents of what they pick |
| Compare and choose one | The candidates side by side | The candidates themselves |
| Write or edit | The place to write | Opens when needed |
| Watch over something | The current state, and what is different from usual | A record of what happened |

Filters on the left, a table in the middle and details on the right is a layout for the third row. If you use it for people in the other rows, they have to search every time.

### 3. Compare ideas

Come up with ideas that have a different focus. Changing any of these gives you a different layout.

- The focus (a list, one item, an amount, time, a place)
- How much is shown at once (everything, one group, one item)
- What things are ordered by (time, due date, place, person, the order of the work)
- How details appear (always at the side, on top, opened in place, on another screen, not at all)
- Who picks the next item (people look for it, or the screen brings it up)

Walk through the most common task from start to finish in each idea. Compare how many clicks it takes and how far the eye has to move.

### 4. Make it look good, for reasons you can name

| Question | What it looks like when it isn’t done |
| --- | --- |
| If you squint, does the focus still stand out? | Surfaces of the same size and weight sit in a row |
| Do things with different roles have different shapes? | A name and its count, or a heading and a value, are written in the same style |
| Are related things close, and unrelated things apart? | Every gap is the same |
| Are light and color only where they mean something? | Decorative color stands out more than the selected item |
| Do the edges and starting positions line up? | The left edge shifts from one surface to the next |
| Does the density fit the subject? | An urgent screen is full of explanations. A screen for careful reading is cramped |
| **Does it still work if you swap in another subject?** | If it does, it isn’t built from the subject yet |

The last question matters most. In at least one place, use an order or a shape that only your subject has, such as shelf locations for a library or the order of stops for deliveries. Use it where it saves people work, not as decoration.

### 5. Look, then fix

Take screenshots with a typical number of items, with the most, and with none, at a wide width and at a phone width (390px). Look at the images. In the record, write what you actually noticed and what you fixed. If all you can write is “no problems”, go back to the table above and answer each question again.

## The frame that never changes

These stay the same for every subject.

- The app’s name is at the far left of the header. It links to the home screen, and nothing goes to its left (`brand` and `onHome` of `AppFrame`)
- Don’t hide the navigation. On small screens it becomes a narrow rail on the left, and on phones a row at the bottom (`AppFrame` takes care of this). Keep the bottom row to about four fixed items with `phoneNav`, and let people reach the other screens from inside those
- Don’t add buttons that only close something. Close it with the same button or row that opened it. Clicking outside closes only surfaces that are just for looking, such as an enlarged image. Close surfaces with input using “Cancel” and the action that decides
- Don’t show status by color alone. Add text or an icon

## Same data, different screens

These are screens built from 150 tickets. They all use the same data.

| Who uses it | Focus | Left out |
| --- | --- | --- |
| Someone answering one by one | The most urgent ticket, and a box to write the reply | The list, the filters |
| A manager fixing delays and uneven load | How much each person has, and how late it is | The reply box, search |
| Someone reducing repeat questions | The most common questions, in order, and their wording | The status and due date of each ticket |
| Someone looking up past conversations | The list and its filters | Rankings, comparing amounts |

The sample “Tickets and cases” is a screen for the person in the fourth row.
