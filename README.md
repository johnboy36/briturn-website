# Briturn — Britain Returning to Europe

A news aggregator focused on the campaign for Great Britain to rejoin the European Union. Built on the [Newsbit Bootstrap template](https://github.com/themefisher/newsbit-bootstrap) with a PHP backend and vanilla JavaScript frontend.

**Domains:** briturn.com | briturn.co.uk  
**Topic:** Brexit, UK-EU relations, European politics, the Rejoin movement

---

## How it works

- On each page request, PHP checks a JSON cache file (`theme/api/cache/news.json`)
- If the cache is older than **60 minutes**, PHP fetches fresh articles from [TheNewsAPI](https://www.thenewsapi.com/) and writes them to the cache
- The browser receives the cached JSON and vanilla JavaScript populates all page sections dynamically

---

## Deployment on AWS (Apache + PHP)

### Requirements

- PHP 7.4+ with **cURL** extension enabled (falls back to `file_get_contents` if unavailable)
- Apache with `.htaccess` support (or equivalent rewrite rules)
- Write access to `theme/api/cache/` for the web server user

### Steps

**1. Copy and configure the API key**

```bash
cp theme/api/config.example.php theme/api/config.php
```

Edit `theme/api/config.php` and set your API key:

```php
define('NEWSAPI_KEY', 'your_key_here');
```

> `config.php` is in `.gitignore` — it will **never** be committed to source control.

**2. Make the cache directory writable by Apache**

```bash
chmod 775 theme/api/cache
chown -R www-data:www-data theme/api/cache   # adjust user if not www-data
```

**3. Deploy `theme/` to your web root**

Upload the contents of the `theme/` directory to your Apache document root (e.g. `/var/www/html/`).

**4. Test the PHP endpoint directly**

```
https://yourdomain.com/api/news.php
```

It should return a JSON object with a `data` array of news articles. If you see `{"data":[],"error":"..."}`, check your API key and that cURL is enabled.

---

## Local development

You need a local PHP server to test the API proxy. The simplest way:

```bash
cd theme
php -S localhost:8080
```

Then open `http://localhost:8080` in your browser.

---

## API usage (free tier)

The free tier of TheNewsAPI allows **100 requests/day** and **3 articles per request**.  
Briturn makes **4 searches per cache refresh** (Brexit, rejoin EU, European Union UK politics, UK Europe relations), returning up to 12 unique articles per hour.

With a 60-minute cache: 4 requests × 24 hours = **96 requests/day** — within the free limit.

---

## Project structure

```
theme/                  ← deploy this directory to your web server
├── index.html          ← single-page frontend
├── css/style.css       ← theme stylesheet
├── js/
│   ├── custom.js       ← theme JS (nav, slick init)
│   └── briturn.js      ← news fetching and DOM rendering (vanilla JS)
├── api/
│   ├── news.php        ← PHP proxy + 60-minute file cache
│   ├── config.php      ← API key config (gitignored — create from example)
│   ├── config.example.php
│   └── cache/          ← runtime JSON cache (must be writable by web server)
└── images/news/
    └── placeholder.svg ← fallback image for articles with no thumbnail
```

---

## Built with

- [Newsbit Bootstrap Template](https://github.com/themefisher/newsbit-bootstrap) (MIT licence)
- [TheNewsAPI](https://www.thenewsapi.com/) — news data
- Bootstrap 4, jQuery, Slick Carousel, Font Awesome


<!-- download -->
## Download and Installation

Download this template from [Github](https://github.com/themefisher/newsbit/archive/main.zip)

<!-- installation -->
### Basic Usages

After downloading the template, you can simply edit the HTML and CSS files from the `theme` folder. To preview the changes you make to the code, you can open the index.html file in your web browser.

### Advanced Usage

For advanced usage, you have some prerequisites to install. Then you can run it on your localhost. You can view the package.json file to see which scripts are included.

#### Install prerequisites (once for a machine)

* **Node Installation:** [Install node js](https://nodejs.org/en/download/)
* **Gulp Installation:** Install gulp globally from your terminal

```
npm install --global gulp-cli
```

Or visit the original [Gulp docs](https://gulpjs.com/docs/en/getting-started/quick-start)

#### Local setup

After successfully installing those dependencies, open this theme with any IDE [[VS Code](https://code.visualstudio.com/) recommended], and then open the internal terminal of IDM [vs code shortcut <code>ctrl/cmd+\`</code>]

* Install dependencies

```
npm install
```

* Run locally

```
npm run dev
```

After that, it will open up a preview of the template in your default browser, watch for changes to source files, and live reload the browser when changes are saved.

#### Production Build

After finishing all the customization, you can create a production build by running this command.

```
npm run build
```

Now you get a `theme` folder that has all the changes you have made. you can use this folder as your main theme.

👉🏻 [visit documentation](https://docs.themefisher.com/newsbit/)

<!-- reporting issue -->
## Reporting Issues

We use GitHub Issues as the official bug tracker for the newsbit Template. Please Search [existing issues](https://github.com/themefisher/newsbit/issues). It’s possible someone has already reported the same problem.
If your problem or idea has not been addressed yet, feel free to [open a new issue](https://github.com/themefisher/newsbit/issues).

<!-- support -->
## Technical Support or Questions (Paid)

If you have questions or need help integrating the product please [contact us](mailto:mehedi@themefisher.com) instead of opening an issue.

<!-- licence -->
## License

Copyright (c) 2016 - Present, Designed & Developed by [Themefisher](https://themefisher.com)

**Code License:** Released under the [MIT](https://github.com/themefisher/newsbit/blob/main/LICENSE) license.

**Image license:** The images are only for demonstration purposes. They have their license, we don't have permission to share those images.
