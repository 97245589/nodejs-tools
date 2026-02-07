var exceljs = require('exceljs')
var fs = require("fs")
var readdir = require("fs/promises").readdir
var path = require("path")

var parse = async function (filename) {
    var wb = new exceljs.Workbook()

    await wb.xlsx.readFile(filename)
    var ws = wb.getWorksheet(1)

    var head
    var meta = {}
    var lua = 'return {\n'

    ws.eachRow((row, rownumber) => {
        if (rownumber == 1) {
            head = row.values
            return
        } else if (rownumber == 2) {
            var arr = row.values
            for (var i = 0; i < arr.length; ++i) {
                var str = arr[i]
                if (typeof (str) != "string") {
                    continue
                }
                if (!str.includes('s')) {
                    continue
                }
                meta[i] = head[i]
            }
            // console.log(meta)
            return
        } else {
            var arr = row.values
            var id = arr[1]
            if (typeof (id) != "number") {
                return
            }
            // console.log(id, arr)
            var infostr = `[${id}]={`
            for (var k in meta) {
                var kname = meta[k]
                var val = arr[k]
                var attr
                if (typeof (val) == "string" && !val.includes('{')) {
                    attr = `${kname}="${val}",`
                } else {
                    attr = `${kname}=${val},`
                }
                infostr += attr
            }
            infostr += "},\n"
            lua += infostr
        }
    })

    lua += '}'
    return lua
}

var handle_dir = async function (inputdir, outputdir) {
    const files = await readdir(inputdir);
    for (var filename of files) {
        if (!filename.endsWith(".xlsx")) {
            continue
        }
        var inpath = path.join(inputdir, filename)
        var lua = await parse(inpath)
        var name = path.parse(filename).name
        var outpath = path.join(outputdir, name + ".lua")
        fs.writeFileSync(outpath, lua)
        console.log("build", outpath)
    }
}

var main = async function () {
    var args = process.argv.slice(2)
    var inputdir = path.resolve(args[0])
    var outputdir = path.resolve(args[1])
    await handle_dir(inputdir, outputdir)
}
main()
// npm run pkg