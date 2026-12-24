const fs = require('node:fs');
const crypto = require('node:crypto');
const htmlMinifier = require('html-minifier-terser');
const CleanCSS = require('clean-css');
const terser = require('terser');
const sharp = require('sharp');
const chokidar = require('chokidar');

async function build() {
    let html = fs.readFileSync('src/index.html', 'utf8');
    let css = fs.readFileSync('src/style.css', 'utf8');
    const files = {};
    const report = [];
    let before = 0;
    let after = 0;

    function save(source, content, name = source) {
        const oldSize = fs.statSync('src/' + source).size;
        const newSize = Buffer.byteLength(content);
        before += oldSize;
        after += newSize;

        if (name !== 'index.html') {
            const hash = crypto.createHash('sha256').update(content).digest('hex').slice(0, 8);
            const dot = name.lastIndexOf('.');
            name = name.slice(0, dot) + '.' + hash + name.slice(dot);
            html = html.replaceAll(source, name);
            css = css.replaceAll(source, name);
        }
        files[name] = content;
        report.push({ Файл: source, До: oldSize, После: newSize });
    }

    for (const image of fs.readdirSync('src/images')) {
        const name = 'images/' + image;
        const data = fs.readFileSync('src/' + name);
        if (image.endsWith('.png')) {
            const small = await sharp(data).webp({ quality: 90 }).toBuffer();
            save(name, small, name.replace('.png', '.webp'));
        } else {
            save(name, data);
        }
    }

    const result = new CleanCSS().minify(css);
    if (result.errors.length) throw Error(result.errors.join('\n'));
    save('style.css', result.styles);

    for (const name of ['script.js', 'animations.js']) {
        const code = fs.readFileSync('src/' + name, 'utf8');
        const compact = await terser.minify(code);
        save(name, compact.code);
    }
    for (const library of fs.readdirSync('src/libraries')) {
        const name = 'libraries/' + library;
        save(name, fs.readFileSync('src/' + name));
    }

    const page = await htmlMinifier.minify(html, {
        collapseWhitespace: true,
        conservativeCollapse: true,
        removeComments: true
    });
    save('index.html', page);

    fs.rmSync('dist', { recursive: true, force: true });
    fs.mkdirSync('dist/images', { recursive: true });
    fs.mkdirSync('dist/libraries');
    for (const [name, content] of Object.entries(files)) {
        fs.writeFileSync('dist/' + name, content);
    }
    report.push({ Файл: 'Итого', До: before, После: after });
    const lines = report.map(row => row.Файл.padEnd(35) + row.До.toString().padStart(10) + row.После.toString().padStart(12));
    fs.writeFileSync('report.txt', 'Файл                               До (байт) После (байт)\n' + lines.join('\n'));
    console.table(report);
}

let queue = Promise.resolve();
function start() {
    queue = queue.then(build).catch(error => {
        console.error('Ошибка сборки:', error.message);
        process.exitCode = 1;
    });
}

start();
if (process.argv.includes('--watch')) {
    chokidar.watch('src', { ignoreInitial: true, awaitWriteFinish: true }).on('all', start);
}
