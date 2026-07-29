"use strict";
/*
 * 对 JavaScript 原生功能进行最小扩展。
 * 本库专为习惯 .NET 开发风格的团队设计，提供与 .NET 相似的 API。
 * 在保持 JavaScript 特性的同时，最大程度地复现了 .NET 的开发体验。
 * 让 .NET 开发者在前端开发中能够使用熟悉的方法和概念。
 *
 * version：1.9.0
 * last change：2026-07-29
 * Author：http://www.thinksea.com/
 * projects url:https://github.com/thinksea/jsext
 *
 * @see 对应 .NET 功能对照：
 *   - Number.format → int.ToString() / double.ToString()
 *   - Date.format → DateTime.ToString()
 *   - String.trim → String.Trim()
 *   - Array.indexOf/remove → List<T>.IndexOf/Remove
 *   - URI 扩展 → UriBuilder / HttpUtility.ParseQueryString
 *   - getFileName/Extension → Path.GetFileName/GetExtension
 *   - 颜色转换 → ColorConverter
*/
Number.prototype.format = function (pattern) {
    if (!pattern)
        return this.toString();
    let num = this;
    //if (num === undefined) return undefined;
    //if (num == null) return null;
    //if (num == "") return "";
    if (typeof (num) !== "undefined" && num != null && pattern) { //对小数点后数字做四舍五入。
        let lio = pattern.lastIndexOf(".");
        if (lio != -1) {
            let How = pattern.length - lio - 1;
            num = Math.round(num * Math.pow(10, How)) / Math.pow(10, How);
        }
    }
    let strarr = num ? num.toString().split('.') : ['0'];
    let fmtarr = pattern ? pattern.split('.') : [''];
    let retstr = '';
    let negativeNumber = num < 0; //指示是否负数
    // 整数部分，不包含负号
    let str = (negativeNumber ? strarr[0].substring(1) : strarr[0]);
    let fmt = fmtarr[0];
    let i = str.length - 1;
    let comma = false;
    for (let f = fmt.length - 1; f >= 0; f--) {
        switch (fmt.substring(f, f + 1)) {
            case '#':
                if (i >= 0) {
                    retstr = str.substring(i, i + 1) + retstr;
                    i--;
                }
                break;
            case '0':
                if (i >= 0) {
                    retstr = str.substring(i, i + 1) + retstr;
                    i--;
                }
                else
                    retstr = '0' + retstr;
                break;
            case ',':
                comma = true;
                retstr = ',' + retstr;
                break;
        }
    }
    if (i >= 0) {
        if (comma) {
            let l = str.length;
            for (; i >= 0; i--) {
                retstr = str.substring(i, i + 1) + retstr;
                if (i > 0 && ((l - i) % 3) == 0)
                    retstr = ',' + retstr;
            }
        }
        else
            retstr = str.substring(0, i + 1) + retstr;
    }
    retstr = retstr + '.';
    // 处理小数部分  
    str = strarr.length > 1 ? strarr[1] : '';
    fmt = fmtarr.length > 1 ? fmtarr[1] : '';
    i = 0;
    for (let f = 0; f < fmt.length; f++) {
        switch (fmt.substring(f, f + 1)) {
            case '#':
                if (i < str.length) {
                    retstr += str.substring(i, i + 1);
                    i++;
                }
                break;
            case '0':
                if (i < str.length) {
                    retstr += str.substring(i, i + 1);
                    i++;
                }
                else
                    retstr += '0';
                break;
        }
    }
    return (negativeNumber ? '-' : '') + retstr.replace(/^,+/, '').replace(/\.$/, '');
};
Date.prototype.format = function (pattern, local) {
    if (!pattern)
        return this.toString();
    let time = {};
    time.Year = this.getFullYear();
    time.TYear = ("" + time.Year).substring(2);
    time.Month = this.getMonth() + 1;
    time.TMonth = time.Month < 10 ? "0" + time.Month : time.Month;
    time.Day = this.getDate();
    time.TDay = time.Day < 10 ? "0" + time.Day : time.Day;
    time.Hour = this.getHours();
    time.THour = time.Hour < 10 ? "0" + time.Hour : time.Hour;
    time.hour = time.Hour < 13 ? time.Hour : time.Hour - 12;
    time.Thour = time.hour < 10 ? "0" + time.hour : time.hour;
    time.Minute = this.getMinutes();
    time.TMinute = time.Minute < 10 ? "0" + time.Minute : time.Minute;
    time.Second = this.getSeconds();
    time.TSecond = time.Second < 10 ? "0" + time.Second : time.Second;
    time.Millisecond = this.getMilliseconds();
    time.Week = this.getDay();
    time.AmPm = time.Hour < 13 ? 0 : 1;
    if (typeof (pattern) !== "undefined" && pattern.replace(/\s/g, "").length > 0) {
        //定义局部变量的类型，限制对象索引键的取值范围，避免出现编译错误。
        let loc = (local ? this.formatLocal[local] : this.formatLocal["en"]);
        time.regs = {
            "yyyy": time.Year,
            "yyy": time.Year,
            "yy": time.TYear,
            "y": time.TYear,
            "MMMM": loc.MonthLong[time.Month - 1],
            "MMM": loc.Month[time.Month - 1],
            "MM": time.TMonth,
            "M": time.Month,
            "dddd": loc.WeekLong[time.Week],
            "ddd": loc.Week[time.Week],
            "dd": time.TDay,
            "d": time.Day,
            "HH": time.THour,
            "H": time.Hour,
            "hh": time.Thour,
            "h": time.hour,
            "mm": time.TMinute,
            "m": time.Minute,
            "ss": time.TSecond,
            "s": time.Second,
            "fff": (time.Millisecond / 1000).format("0.000").substring(2),
            "ff": (time.Millisecond / 1000).format("0.00").substring(2),
            "f": (time.Millisecond / 1000).format("0.0").substring(2),
            "FFF": (time.Millisecond / 1000).format("0.###").substring(2),
            "FF": (time.Millisecond / 1000).format("0.##").substring(2),
            "F": (time.Millisecond / 1000).format("0.#").substring(2),
            "tt": loc.AMPMLong[time.AmPm],
            "t": loc.AMPM[time.AmPm]
        };
        let result = "";
        let finded = false;
        while (pattern.length > 0) {
            finded = false;
            for (let keyword in time.regs) {
                if (pattern.substring(0, keyword.length) == keyword) {
                    result += time.regs[keyword];
                    pattern = pattern.substring(keyword.length);
                    finded = true;
                    break;
                }
            }
            if (!finded) {
                result += pattern[0];
                pattern = pattern.substring(1);
            }
        }
        return result;
    }
    else {
        pattern = time.Year + "-" + time.Month + "-" + time.Day + " " + time.Hour + ":" + time.Minute + ":" + time.Second;
        return pattern;
    }
};
Date.prototype.formatLocal = {
    "en": {
        Month: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        MonthLong: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
        Week: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        WeekLong: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        AMPM: ["A", "P"],
        AMPMLong: ["AM", "PM"],
    },
    "zh_cn": {
        Month: ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"],
        MonthLong: ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"],
        Week: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
        WeekLong: ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"],
        AMPM: ["", "午"],
        AMPMLong: ["", "午后"],
    }
};
Date.prototype.addMilliseconds = function (value) {
    let date = this;
    date.setMilliseconds(date.getMilliseconds() + value);
    return date;
};
Date.prototype.addMilliseconds2 = function (value) {
    let date = new Date(this);
    date.setMilliseconds(date.getMilliseconds() + value);
    return date;
};
Date.prototype.addSeconds = function (value) {
    let date = this;
    date.setSeconds(date.getSeconds() + value);
    return date;
};
Date.prototype.addSeconds2 = function (value) {
    let date = new Date(this);
    date.setSeconds(date.getSeconds() + value);
    return date;
};
Date.prototype.addMinutes = function (value) {
    let date = this;
    date.setMinutes(date.getMinutes() + value);
    return date;
};
Date.prototype.addMinutes2 = function (value) {
    let date = new Date(this);
    date.setMinutes(date.getMinutes() + value);
    return date;
};
Date.prototype.addHours = function (value) {
    let date = this;
    date.setHours(date.getHours() + value);
    return date;
};
Date.prototype.addHours2 = function (value) {
    let date = new Date(this);
    date.setHours(date.getHours() + value);
    return date;
};
Date.prototype.addDays = function (value) {
    let date = this;
    date.setDate(date.getDate() + value);
    return date;
};
Date.prototype.addDays2 = function (value) {
    let date = new Date(this);
    date.setDate(date.getDate() + value);
    return date;
};
Date.prototype.addMonths = function (value) {
    let date = this;
    date.setMonth(date.getMonth() + value);
    return date;
};
Date.prototype.addMonths2 = function (value) {
    let date = new Date(this);
    date.setMonth(date.getMonth() + value);
    return date;
};
Date.prototype.addYears = function (value) {
    let date = this;
    date.setFullYear(date.getFullYear() + value);
    return date;
};
Date.prototype.addYears2 = function (value) {
    let date = new Date(this);
    date.setFullYear(date.getFullYear() + value);
    return date;
};
Array.prototype.indexOf = function (p_var) {
    for (let i = 0; i < this.length; i++) {
        if (this[i] == p_var) {
            return (i);
        }
    }
    return (-1);
};
Array.prototype.remove = function (o) {
    let i = this.indexOf(o);
    if (i > -1)
        this.splice(i, 1);
    return (i > -1);
};
/**
* 通过替换为转义码来转义最小的元字符集（\、*、+、?、|、{、[、(、)、^、$、.、# 和空白）。（为 JavaScript RegExp 对象添加的扩展方法。）
     * @param str 一个可能包含正则表达式元字符的字符串。
     * @returns 替换后的字符串。
     * @example
     *     var s="abc$def";
     *     alert(regExpEscape(s));//输出 abc\$def。
     */
function regExpEscape(str) {
    return str.replace(/\\/gi, "\\")
        .replace(/\*/gi, "\\*")
        .replace(/\+/gi, "\\+")
        .replace(/\?/gi, "\\?")
        .replace(/\|/gi, "\\|")
        .replace(/\{/gi, "\\{")
        .replace(/\[/gi, "\\[")
        .replace(/\(/gi, "\\(")
        .replace(/\)/gi, "\\)")
        .replace(/\^/gi, "\\^")
        .replace(/\$/gi, "\\$")
        .replace(/\./gi, "\\.")
        .replace(/\#/gi, "\\#");
}
String.prototype.startsWith = function (searchString, position) {
    if (this.length >= searchString.length) {
        if (typeof (position) === "undefined") {
            return this.substring(0, searchString.length) == searchString;
        }
        else {
            return this.substring(position, position + searchString.length) == searchString;
        }
    }
    return false;
};
String.prototype.endsWith = function (searchString, position) {
    if (this.length >= searchString.length) {
        if (typeof (position) === "undefined") {
            return this.substring(this.length - searchString.length) == searchString;
        }
        else {
            return this.substring(position - searchString.length, position - searchString.length + searchString.length) == searchString;
        }
    }
    return false;
};
String.prototype.trim = function (trimChars) {
    if (typeof (trimChars) === "undefined" || trimChars === null || (trimChars instanceof Array && trimChars.length == 0)) { //如果参数“trimChars"是 null或一个空数组则改为删除空白字符。
        return this.replace(/^\s*/, '').replace(/\s*$/, '');
    }
    else {
        let sReg = "";
        if (trimChars instanceof Array && trimChars.length > 0) { //处理单个数组参数指定排除字符的情况。
            for (let i = 0; i < trimChars.length; i++) {
                if (sReg.length > 0) {
                    sReg += "|";
                }
                sReg += regExpEscape(trimChars[i]);
            }
        }
        else { //处理单个字符参数指定排除字符的情况。
            sReg = regExpEscape(trimChars);
            if (arguments.length > 1) {
                for (let i = 1; i < arguments.length; i++) {
                    if (sReg.length > 0) {
                        sReg += "|";
                    }
                    sReg += regExpEscape(arguments[i]);
                }
            }
        }
        let rg = new RegExp("^(" + sReg + ")*");
        let str = this.replace(rg, '');
        rg = new RegExp("(" + sReg + ")*$");
        return str.replace(rg, '');
    }
};
String.prototype.trimStart = function (trimChars) {
    if (trimChars === null || (trimChars instanceof Array && trimChars.length == 0)) { //如果参数“trimChars"是 null或一个空数组则改为删除空白字符。
        return this.replace(/^\s*/, '');
    }
    else {
        let sReg = "";
        if (trimChars instanceof Array && trimChars.length > 0) { //处理单个数组参数指定排除字符的情况。
            for (let i = 0; i < trimChars.length; i++) {
                if (sReg.length > 0) {
                    sReg += "|";
                }
                sReg += regExpEscape(trimChars[i]);
            }
        }
        else { //处理单个字符参数指定排除字符的情况。
            sReg = regExpEscape(trimChars);
            if (arguments.length > 1) {
                for (let i = 1; i < arguments.length; i++) {
                    if (sReg.length > 0) {
                        sReg += "|";
                    }
                    sReg += regExpEscape(arguments[i]);
                }
            }
        }
        let rg = new RegExp("^(" + sReg + ")*");
        return this.replace(rg, '');
    }
};
String.prototype.trimEnd = function (trimChars) {
    if (trimChars === null || (trimChars instanceof Array && trimChars.length == 0)) { //如果参数“trimChars"是 null或一个空数组则改为删除空白字符。
        return this.replace(/\s*$/, '');
    }
    else {
        let sReg = "";
        if (trimChars instanceof Array && trimChars.length > 0) { //处理单个数组参数指定排除字符的情况。
            for (let i = 0; i < trimChars.length; i++) {
                if (sReg.length > 0) {
                    sReg += "|";
                }
                sReg += regExpEscape(trimChars[i]);
            }
        }
        else { //处理单个字符参数指定排除字符的情况。
            sReg = regExpEscape(trimChars);
            if (arguments.length > 1) {
                for (let i = 1; i < arguments.length; i++) {
                    if (sReg.length > 0) {
                        sReg += "|";
                    }
                    sReg += regExpEscape(arguments[i]);
                }
            }
        }
        let rg = new RegExp("(" + sReg + ")*$");
        return this.replace(rg, '');
    }
};
String.prototype.getFileName = function () {
    let right = this.lastIndexOf("?");
    if (right == -1) {
        right = this.length;
    }
    let left = this.lastIndexOf("\\", right - 1);
    if (left == -1) {
        left = this.lastIndexOf("/", right - 1);
    }
    if (left == -1) {
        left = 0;
    }
    else {
        left++;
    }
    return this.substring(left, right);
};
String.prototype.getExtensionName = function () {
    let fileName = this.getFileName();
    let dot = fileName.lastIndexOf(".");
    if (dot == -1) {
        return "";
    }
    return fileName.substring(dot);
};
//#region  URI 参数处理。
/**
 * 封装了 URI 扩展处理功能。
 */
class UriBuilder {
    /**
     * 用指定的 URI 创建此实例。
     * @param uri 一个 uri 字符串。
     */
    constructor(uri) {
        /**
         * URI 基本路径信息。
         */
        this.path = null;
        /**
         * URI 的参数。
         */
        this.query = null;
        /**
         * URI 的页面内部定位标记
         */
        this.mark = null;
        let queryIndex = uri.indexOf('?');
        let sharpIndex = -1;
        if (queryIndex > -1) {
            sharpIndex = uri.indexOf('#', queryIndex + 1);
        }
        else {
            sharpIndex = uri.indexOf('#');
        }
        if (queryIndex > -1) {
            this.path = uri.substring(0, queryIndex);
        }
        else if (sharpIndex > -1) {
            this.path = uri.substring(0, sharpIndex);
        }
        else {
            this.path = uri;
        }
        if (sharpIndex > -1) {
            this.mark = uri.substring(sharpIndex);
        }
        if (queryIndex > -1) {
            let queryString;
            if (sharpIndex > -1) {
                queryString = uri.substring(queryIndex + 1, sharpIndex);
            }
            else {
                queryString = uri.substring(queryIndex + 1);
            }
            if (queryString.length > 0) {
                this.query = new Array();
                let queryList = queryString.split(/&|\?/);
                for (let i = 0; i < queryList.length; i++) {
                    let item = queryList[i];
                    let enqIndex = item.indexOf('=');
                    if (enqIndex > -1) {
                        this.query.push(new UriBuilder.QueryItem(item.substring(0, enqIndex), item.substring(enqIndex + 1)));
                    }
                    else {
                        this.query.push(new UriBuilder.QueryItem(item, null));
                    }
                }
            }
        }
    }
    /**
     * 对参数按照参数名升序排序。
     */
    sortQuery() {
        if (this.query != null) {
            const collator = new Intl.Collator(undefined, {
                sensitivity: 'base'
            });
            this.query.sort((a, b) => { return collator.compare(a.key, b.key); });
        }
    }
    /**
     * 删除值为 null 或 undefined 或者空字符串的参数。
     */
    removeNullOrEmpty() {
        if (this.query != null) {
            for (let i = this.query.length - 1; i >= 0; i--) {
                let item = this.query[i];
                if (typeof (item.value) === "undefined" || item.value === null || item.value === '') {
                    this.query.remove(item);
                }
            }
        }
    }
    /**
     * 返回此实例的字符串表示形式。
     * @returns 返回一个 URI，此实例到字符串表示形式。
     */
    toString() {
        let sb = "";
        if (this.path != null) {
            sb += this.path;
        }
        if (this.query != null && this.query.length > 0) {
            sb += '?';
            for (let i = 0; i < this.query.length; i++) {
                let item = this.query[i];
                if (i > 0) {
                    sb += '&';
                }
                sb += item.toString();
            }
        }
        if (this.mark != null) {
            sb += this.mark;
        }
        return sb;
    }
    /**
     * 从指定的 URI 中获取指定的参数的值。
     * @param name 参数名。
     * @returns 指定参数的值，如果找不到这个参数则返回 null。
     */
    getUriParameter(name) {
        if (this.query != null) {
            let name_lowerCase = name.toLowerCase();
            for (let i = 0; i < this.query.length; i++) {
                let item = this.query[i];
                if (item.key.toLowerCase() == name_lowerCase) {
                    if (item.value === null) {
                        return null;
                    }
                    else {
                        return decodeURIComponent(item.value);
                    }
                }
            }
        }
        //如果没有找到匹配项。
        return null;
    }
    /**
     * 为指定的 URI 设置参数。
     * @param name 参数名。
     * @param value 新的参数值。
     *   - 传入非空字符串：设置为有值参数（?name=value）
     *   - 传入空字符串 ""：设置为空值参数（?name=）
     *   - 传入 null：设置为无值参数（?name），对应 .NET 中参数存在但值为 null 的场景
     */
    setUriParameter(name, value) {
        if (this.query != null) {
            let name_lowerCase = name.toLowerCase();
            for (let i = 0; i < this.query.length; i++) {
                let item = this.query[i];
                if (item.key.toLowerCase() == name_lowerCase) {
                    this.query[i] = new UriBuilder.QueryItem(name, (value === null ? null : encodeURIComponent(value)));
                    return;
                }
            }
        }
        if (this.query === null) {
            this.query = new Array();
        }
        this.query.push(new UriBuilder.QueryItem(name, (value === null ? null : encodeURIComponent(value))));
    }
    /**
     * 从指定的 URI 删除参数。
     * @param name 参数名。
     */
    removeUriParameter(name) {
        if (this.query != null) {
            let name_lowerCase = name.toLowerCase();
            for (let i = 0; i < this.query.length; i++) {
                let item = this.query[i];
                if (item.key.toLowerCase() == name_lowerCase) {
                    this.query.remove(item);
                }
            }
        }
    }
    /**
     * 从指定的 URI 删除所有参数，只保留问号“?”之前的部分或者按照参数选择是否保留页面内部定位标记。
     * @param retainSharp 指示是否应保留页面内部定位标记（井号后的内容）。
     * @returns 已经去除参数的 uri 字符串。
     */
    clearUriParameter(retainSharp) {
        this.query = null;
        if (!retainSharp) {
            this.mark = null;
        }
    }
}
(function (UriBuilder) {
    /**
     * 定义 URI 的参数数据结构。（***此对象仅供内部代码使用，请勿引用。）
     */
    class QueryItem {
        /**
         * 用指定的数据初始化此实例。
         * @param key 参数名
         * @param value 参数值
         */
        constructor(key, value) {
            /**
             * 参数值。
             */
            this.value = null;
            this.key = key;
            this.value = value;
        }
        /**
         * 返回此实例的字符串表示形式。
         */
        toString() {
            var _a;
            if (this.value === null) {
                return this.key;
            }
            else {
                return this.key + "=" + ((_a = this.value) !== null && _a !== void 0 ? _a : '');
            }
        }
    }
    UriBuilder.QueryItem = QueryItem;
})(UriBuilder || (UriBuilder = {}));
//#endregion
String.prototype.getUriParameter = function (name) {
    let r = new UriBuilder(this);
    return r.getUriParameter(name);
};
String.prototype.setUriParameter = function (name, value) {
    let r = new UriBuilder(this);
    r.setUriParameter(name, value);
    return r.toString();
};
String.prototype.removeUriParameter = function (name) {
    let r = new UriBuilder(this);
    r.removeUriParameter(name);
    return r.toString();
};
String.prototype.clearUriParameter = function (retainSharp) {
    let r = new UriBuilder(this);
    r.clearUriParameter(typeof (retainSharp) === "undefined" ? false : retainSharp);
    return r.toString();
};
String.prototype.getUriProtocolAndDomain = function () {
    /// <summary>
    /// 获取指定的 URI 的协议和域名部分。
    /// </summary>
    /// <param name="uri" type="String">一个 uri 字符串。</param>
    /// <returns type="String">
    /// 找不到返回空字符串 “”，否则返回找到的值。
    /// </returns>
    let uri = this;
    let reg = /^[^\/\\]+:\/\/([^\/]+)/gi;
    let m = uri.match(reg);
    if (m) {
        return m[0];
    }
    return "";
};
String.prototype.getUriPath = function () {
    let uri = this;
    if (typeof (uri) === "undefined" || uri === null || uri == "") {
        return null;
    }
    let path = uri.clearUriParameter();
    let filename = path.replace(/^[^\/\\]+:\/\/(([^\/]+$)|([^\/]+\/+)*)/gi, "");
    if (filename != "" && /\./gi.test(filename)) {
        path = path.substring(0, path.length - filename.length);
    }
    let regEndsWith = /\/$/gi;
    if (regEndsWith.test(path)) {
        return path;
    }
    else {
        return path + "/";
    }
};
String.prototype.combineUri = function (uri2) {
    let uri1 = this;
    if (uri1 == "")
        return uri2;
    if (uri2 == "")
        return uri1;
    if (uri2.indexOf("://") >= 0) {
        return uri2;
    }
    let regStartsWith = /^\//gi;
    let regEndsWith = /\/$/gi;
    if (regStartsWith.test(uri2)) {
        return uri1.getUriProtocolAndDomain() + uri2;
    }
    if (regEndsWith.test(uri1)) {
        return uri1 + uri2;
    }
    else {
        return uri1 + "/" + uri2;
    }
};
String.prototype.getFullUri = function () {
    let uri = this;
    let domain = uri.getUriProtocolAndDomain();
    let reg = /^\//gi;
    if (domain == "" && !reg.test(uri)) {
        return uri;
    }
    let r = uri.substring(domain.length, uri.length);
    let reg1 = /(^\/(\.\.\/)+)/gi;
    let reg2 = /(\/[^\/.]+\/..\/)/gi;
    let last = r;
    do {
        r = r.replace(reg1, "/");
        r = r.replace(reg2, "/");
        if (r.length == last.length) {
            break;
        }
        last = r;
    } while (true);
    return domain.combineUri(r);
};
String.prototype.toColorHex = function () {
    let that = this;
    let regHexColor = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/; //十六进制颜色值的正则表达式  
    if (/^(rgb|RGB)/.test(that) || that.split(",").length == 3) {
        let aColor = that.replace(/(?:\(|\)|rgb|RGB)*/g, "").split(",");
        if (aColor.length == 0 || (aColor.length == 1 && aColor[0].length == 0)) {
            return "";
        }
        let strHex = "#";
        for (let i = 0; i < aColor.length; i++) {
            let hex = Number(aColor[i]).toString(16);
            if (hex.length == 1) {
                hex = "0" + hex;
            }
            strHex += hex;
        }
        if (strHex.length !== 7) {
            strHex = that;
        }
        return strHex;
    }
    else if (regHexColor.test(that)) {
        let aNum = that.replace(/#/, "").split("");
        if (aNum.length === 6) {
            return that;
        }
        else if (aNum.length === 3) {
            let numHex = "#";
            for (let i = 0; i < aNum.length; i += 1) {
                numHex += (aNum[i] + aNum[i]);
            }
            return numHex;
        }
        return that;
    }
    else {
        return that;
    }
};
String.prototype.toColorRGB = function () {
    let sColor = this.toLowerCase();
    let regHexColor = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/; //十六进制颜色值的正则表达式  
    if (sColor && regHexColor.test(sColor)) {
        if (sColor.length === 4) {
            let sColorNew = "#";
            for (let i = 1; i < 4; i += 1) {
                sColorNew += sColor.slice(i, i + 1).concat(sColor.slice(i, i + 1));
            }
            sColor = sColorNew;
        }
        //处理六位的颜色值  
        let sColorChange = [];
        for (let i = 1; i < 7; i += 2) {
            sColorChange.push(parseInt("0x" + sColor.slice(i, i + 2)));
        }
        return "RGB(" + sColorChange.join(",") + ")";
    }
    else {
        return sColor;
    }
};
/**
 * 转义一个字符串，使其符合 XML 实体规则。
 * @param str 一个文本片段。
 * @returns 符合 XML 实体规则的文本对象。
 */
function xmlEncode(str) {
    str = str.replace(/\&/g, "&amp;");
    str = str.replace(/\</g, "&lt;");
    str = str.replace(/\>/g, "&gt;");
    str = str.replace(/\'/g, "&apos;");
    str = str.replace(/\"/g, "&quot;");
    return str;
}
/**
 * 将字符串转换为 HTML 编码的字符串。
 * @param str 要编码的字符串。当取值为 null 时，返回空字符串 ""。
 * @returns 编码后的 HTML 文本。
 */
function htmlEncode(str) {
    //if (str == null) return null;
    if (str === null)
        return '';
    return str.replace(/&/gi, "&amp;").replace(/\"/gi, "&quot;").replace(/</gi, "&lt;").replace(/>/gi, "&gt;").replace(/ /gi, "&nbsp;");
}
//function htmlEncode(html) {
//    let temp = document.createElement("div");
//    (temp.textContent != null) ? (temp.textContent = html) : (temp.innerText = html);
//    let output = temp.innerHTML;
//    temp = null;
//    return output;
//}
/**
 * 将已经进行过 HTML 编码的字符串转换为已解码的字符串。
 * @param str 要解码的字符串。当取值为 null 时，返回空字符串 ""。
 * @returns 解码后的 HTML 文本。
 */
function htmlDecode(str) {
    //if (str == null) return null;
    if (str === null)
        return '';
    return str.replace(/&quot;/gi, "\"").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&");
}
//#region 检测移动设备浏览器。
/**
 * 判断用户端访问环境是否移动电话浏览器。
 * @returns 如果是移动电话则返回 true；否则返回 false。
 * @see  http://detectmobilebrowsers.com/ 以此站点提供的解决方案为基础进行了修改。
 */
function isMobile() {
    if (isMobile._isMobile === null) {
        let a = navigator.userAgent || navigator.vendor || window.opera;
        if (/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(a) || /1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(a.substring(0, 4))) {
            if (/MI PAD/i.test(a)) { //过滤掉小米PAD
                isMobile._isMobile = false;
            }
            else {
                isMobile._isMobile = true;
            }
        }
        else {
            isMobile._isMobile = false;
        }
    }
    return isMobile._isMobile;
}
(function (isMobile) {
    isMobile._isMobile = null; //用于缓冲结果，避免冗余计算过程。
})(isMobile || (isMobile = {}));
/**
 * 判断用户端访问环境是否移动电话或平板浏览器。
 * @returns 如果是则返回 true；否则返回 false。
 * @see http://detectmobilebrowsers.com/ 以此站点提供的解决方案为基础进行了修改。
 * 注意：此方法存在一个已知的BUG，无法得知如何识别微软的 surface 平板设备。
 */
function isMobileOrPad() {
    if (isMobileOrPad._isMobileOrPad === null) {
        let a = navigator.userAgent || navigator.vendor || window.opera;
        if (/(android|bb\d+|meego)|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od|ad)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(a) || /1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(a.substring(0, 4))) {
            isMobileOrPad._isMobileOrPad = true;
        }
        else {
            isMobileOrPad._isMobileOrPad = false;
        }
    }
    return isMobileOrPad._isMobileOrPad;
}
(function (isMobileOrPad) {
    isMobileOrPad._isMobileOrPad = null; //用于缓冲结果，避免冗余计算过程。
})(isMobileOrPad || (isMobileOrPad = {}));
//#endregion
/**
 * 判断是否在微信浏览器内访问网页。
 * @returns 如果是则返回 true；否则返回 false。
 */
function isWeixinBrowser() {
    if (/MicroMessenger/i.test(window.navigator.userAgent)) {
        return true;
    }
    else {
        return false;
    }
}
//# sourceMappingURL=jsext.js.map