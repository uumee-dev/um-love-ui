# um-love-ui

[日本語](https://github.com/uumee-dev/um-love-ui/blob/main/README.md) | English

Find, compare, enter, confirm. A React 19 component library for building app screens.

- App structure and navigation: header, navigation, side panels, list and detail, splitters, tabs, breadcrumbs, and search that opens from anywhere. The navigation becomes a narrow rail on small screens and a row at the bottom on phones, so it is never hidden. You can also put a background of slowly drifting shapes behind the app (`SceneBackground`)
- Actions and forms: buttons, menus, text, numbers, dates, choices, tags, files, and editing in place
- Finding things and handling many at once: a toolbar for filters and sorting, tables, bulk actions, paging, and saved views
- Reading and comparing: figures, bar comparisons, code, diffs, notes inside text, and diagrams that flow from input to output
- Conversations and history: tickets and comments, internal notes, records of changes, a box for sending, timelines, and long logs
- Images and media: cards, enlarging, comparing versions and candidates, and cropping
- Notifying, waiting and confirming: notifications, progress, a list of tasks, dialogs, approving and sending back, and unsaved changes

Every component takes choices the same way (`options`) and uses the same names (`label`, `description`, `error`).

- The text that components show on their own comes in Japanese and English (`LocaleProvider`)
- Four color themes (Night, Navy, Cherry, Ink), each in light and dark
- Styles ship as built CSS, so your app doesn’t need to set up Tailwind CSS

[Documentation and demos](https://love-ui.uumee.dev/en/)

## Install

1. Add the package. You need React 19.

   ```sh
   npm install @uumee/um-love-ui
   ```

2. In your entry point, load the fonts and styles, and wrap the app in the providers. Components speak Japanese by default, so set `LocaleProvider` to English.

   ```tsx
   import "@uumee/um-love-ui/fonts.css";
   import "@uumee/um-love-ui/styles.css";
   import { applyCachedTheme, LocaleProvider, ThemeProvider, ToastProvider } from "@uumee/um-love-ui";

   // Apply the last chosen theme before the first render
   applyCachedTheme();

   createRoot(root).render(
     <LocaleProvider locale="en">
       <ThemeProvider>
         <ToastProvider>
           <App />
         </ToastProvider>
       </ThemeProvider>
     </LocaleProvider>,
   );
   ```

### Apps that use Tailwind CSS

If your app also uses Tailwind CSS 4, don’t load `@uumee/um-love-ui/styles.css`. Load `@uumee/um-love-ui/tailwind.css` in your app’s CSS instead. With the built CSS next to your own, classes with the same name overlap and the layout breaks.

```css
@import "tailwindcss";
@import "@uumee/um-love-ui/tailwind.css";
```

um-love-ui sets variables such as `--background`, `--card` and `--primary`. In your app’s CSS, don’t override those names. Only add the ones that are missing.

## Language

The text that components show on their own (button names, errors, units, screen reader text) and the format of dates and numbers come in Japanese and English. The default is Japanese. To switch, wrap your app outside the other providers.

```tsx
import { LocaleProvider } from "@uumee/um-love-ui";

<LocaleProvider locale={isEnglish ? "en" : "ja"}>
  <ThemeProvider>
    <ToastProvider>
      <App />
    </ToastProvider>
  </ThemeProvider>
</LocaleProvider>;
```

- Text you pass as props (`label`, `placeholder` and so on) always appears as is. Your app switches its own text
- The unit for counts (`unit`) can be a string or `{ one: "file", other: "files" }`. The form that fits the count is used
- In English, pass `noun` (what a group is called) as a lowercase singular (`"folder"`), and `actionName` (what an action is called) as a verb (`"Delete"`)
- Get the current language with `useLocale()`, and the names of the color themes with `themesIn(locale)` (`THEMES` is in Japanese)
- Text that comes from the browser, such as messages about an invalid format, is in the browser’s language
- `<html lang>` is not changed. Set it in your app to match the language

## Before you build a screen

If you copy the layout of a sample, you get a screen that doesn’t fit your subject. um-love-ui comes with a guide to designing screens and a checker for it.

```sh
npx um-love-ui design --lang en                    # Read how to design a screen
npx um-love-ui design parts --lang en              # Read when to use each component
npx um-love-ui design new src/Loan.tsx --lang en   # Create a design record (who uses it, how many items, ideas compared, reasons)
npx um-love-ui design check src --lang en          # Find gaps in the record, choices without reasons, and copied samples
```

Without `--lang en`, the commands answer in Japanese. Design records can be written in either language.

Add `um-love-ui design check src --lang en` to your app’s checks. If AI writes your screens, also add this line to your app’s `CLAUDE.md` or `AGENTS.md`.

```md
Before creating or changing a screen, read `npx um-love-ui design --lang en` and write a design record first.
```

## Bugs, ideas and vulnerabilities

Send bugs and ideas as an [issue](https://github.com/uumee-dev/um-love-ui/issues), in English or Japanese. Report vulnerabilities privately, following [SECURITY.md](https://github.com/uumee-dev/um-love-ui/blob/main/SECURITY.md). Pull requests are not accepted.

## License

[MIT](https://github.com/uumee-dev/um-love-ui/blob/main/LICENSE)
