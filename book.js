'use strict'
;(()=>{
const $=id=>document.getElementById(id), qa=(q,r=document)=>Array.from(r.querySelectorAll(q))
const icons={compare:'M3 5h7v14H3zM14 5h7v14h-7z',
 heart:'M12 20.5S3 15.2 3 8.7A4.9 4.9 0 0 1 12 6a4.9 4.9 0 0 1 9 2.7c0 6.5-9 11.8-9 11.8Z',
 grid:'M3 4q0-1 1-1h5q1 0 1 1v5q0 1-1 1H4q-1 0-1-1zM14 4q0-1 1-1h5q1 0 1 1v5q0 1-1 1h-5q-1 0-1-1zM3 15q0-1 1-1h5q1 0 1 1v5q0 1-1 1H4q-1 0-1-1zM14 15q0-1 1-1h5q1 0 1 1v5q0 1-1 1h-5q-1 0-1-1z',
 book:'M12 6C10 4 5 4 2 5v14c3-1 8-1 10 1 2-2 7-2 10-1V5c-3-1-8-1-10 1zm0 0v14', share:'M12 15V3m-4.5 4.5L12 3l4.5 4.5M6 10H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-1',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',pen:'M3 21l5-1.5L21 6.6Q22 5.5 19 3q-1.5-1-2.5 0L4 16zM14 5.5l4.5 4.5M4 16l4 3.5',expand:'M14.5 4H20v5.5M20 4l-6.5 6.5M9.5 20H4v-5.5M4 20l6.5-6.5',cube:'M12 2l9 5v10l-9 5-9-5V7zM3.5 7.5 12 12l8.5-4.5M12 12v9.5',undo:'M4 4v6h6M4 10a8.6 8.6 0 1 1 2 8',minus:'M5 12h14',plus:'M5 12h14m-7-7v14',orbit:'M8 7c-3 .7-5 2-5 4 0 3 4 5 9 5s9-2 9-5c0-2-2-3.4-5-4M8 13l4 3-4 3M12 5v5',target:'M8 3H4q-1 0-1 1v4m13-5h4q1 0 1 1v4M8 21H4q-1 0-1-1v-4m13 5h4q1 0 1-1v-4M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',dots:'M5 12h.5M12 12h.5M19 12h.5',cord:'M8 3h8v7H8zM10 3v3m4-3v3m-2 4v6a4.5 4.5 0 1 1-9 0v-4M9 11h6',plug:'M8 3v6m8-6v6M5 9h14v3a7 7 0 0 1-14 0zM12 19v3',split:'M3 7l9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 17l9 5 9-5',sliders:'M4 7h3m5 0h8M4 17h8m5 0h3M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8m7-11v5l3 2',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',close:'M6 6l12 12M6 18 18 6'}
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(row * cellSize, col * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

(function (factory) {
  if (typeof define === 'function' && define.amd) {
      define([], factory);
  } else if (typeof exports === 'object') {
      module.exports = factory();
  }
}(function () {
    return qrcode;
}));

const glyphs={"QrCode":"<rect width=\"5\" height=\"5\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"5\" height=\"5\" x=\"16\" y=\"3\" rx=\"1\"/><rect width=\"5\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\"/><path d=\"M21 16h-3a2 2 0 0 0-2 2v3\"/><path d=\"M21 21v.01\"/><path d=\"M12 7v3a2 2 0 0 1-2 2H7\"/><path d=\"M3 12h.01\"/><path d=\"M12 3h.01\"/><path d=\"M12 16v.01\"/><path d=\"M16 12h1\"/><path d=\"M21 12v.01\"/><path d=\"M12 21v-1\"/>","ArrowLeftRight":"<path d=\"M8 3 4 7l4 4\"/><path d=\"M4 7h16\"/><path d=\"m16 21 4-4-4-4\"/><path d=\"M20 17H4\"/>","ChevronDown":"<path d=\"m6 9 6 6 6-6\"/>","PanelLeftClose":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"m16 15-3-3 3-3\"/>","PanelLeftOpen":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"m14 9 3 3-3 3\"/>","Orbit":"<path d=\"M20.341 6.484A10 10 0 0 1 10.266 21.85\"/><path d=\"M3.659 17.516A10 10 0 0 1 13.74 2.152\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/><circle cx=\"19\" cy=\"5\" r=\"2\"/><circle cx=\"5\" cy=\"19\" r=\"2\"/>","Rotate3d":"<path d=\"M16.466 7.5C15.643 4.237 13.952 2 12 2 9.239 2 7 6.477 7 12s2.239 10 5 10c.342 0 .677-.069 1-.2\"/><path d=\"m15.194 13.707 3.814 1.86-1.86 3.814\"/><path d=\"M19 15.57c-1.804.885-4.274 1.43-7 1.43-5.523 0-10-2.239-10-5s4.477-5 10-5c4.838 0 8.873 1.718 9.8 4\"/>","Pause":"<rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/><rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/>","Download":"<path d=\"M12 15V3\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5\"/>","Copy":"<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","Check":"<path d=\"M20 6 9 17l-5-5\"/>","Layers2":"<path d=\"M13 13.74a2 2 0 0 1-2 0L2.5 8.87a1 1 0 0 1 0-1.74L11 2.26a2 2 0 0 1 2 0l8.5 4.87a1 1 0 0 1 0 1.74z\"/><path d=\"m20 14.285 1.5.845a1 1 0 0 1 0 1.74L13 21.74a2 2 0 0 1-2 0l-8.5-4.87a1 1 0 0 1 0-1.74l1.5-.845\"/>","Bookmark":"<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\"/>","Image":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/>","ArrowRight":"<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>","Link2":"<path d=\"M9 17H7A5 5 0 0 1 7 7h2\"/><path d=\"M15 7h2a5 5 0 1 1 0 10h-2\"/><line x1=\"8\" x2=\"16\" y1=\"12\" y2=\"12\"/>","Heart":"<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\"/>","SquarePlus":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M8 12h8\"/><path d=\"M12 8v8\"/>","Plus":"<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>","X":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","CheckCheck":"<path d=\"M18 6 7 17l-5-5\"/><path d=\"m22 10-7.5 7.5L13 16\"/>","Undo2":"<path d=\"M9 14 4 9l5-5\"/><path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11\"/>","SwatchBook":"<path d=\"M11 17a4 4 0 0 1-8 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2Z\"/><path d=\"M16.7 13H19a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H7\"/><path d=\"M 7 17h.01\"/><path d=\"m11 8 2.3-2.3a2.4 2.4 0 0 1 3.404.004L18.6 7.6a2.4 2.4 0 0 1 .026 3.434L9.9 19.8\"/>","Share2":"<circle cx=\"18\" cy=\"5\" r=\"3\"/><circle cx=\"6\" cy=\"12\" r=\"3\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><line x1=\"8.59\" x2=\"15.42\" y1=\"13.51\" y2=\"17.49\"/><line x1=\"15.41\" x2=\"8.59\" y1=\"6.51\" y2=\"10.49\"/>","Glasses":"<circle cx=\"6\" cy=\"15\" r=\"4\"/><circle cx=\"18\" cy=\"15\" r=\"4\"/><path d=\"M14 15a2 2 0 0 0-2-2 2 2 0 0 0-2 2\"/><path d=\"M2.5 13 5 7c.7-1.3 1.4-2 3-2\"/><path d=\"M21.5 13 19 7c-.7-1.3-1.5-2-3-2\"/>","Scan":"<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/>","Eye":"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","History":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/><path d=\"M12 7v5l4 2\"/>","Clock3":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6h4\"/>","Palette":"<path d=\"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z\"/><circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>","SlidersHorizontal":"<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>","Search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","Aperture":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m14.31 8 5.74 9.94\"/><path d=\"M9.69 8h11.48\"/><path d=\"m7.38 12 5.74-9.94\"/><path d=\"M9.69 16 3.95 6.06\"/><path d=\"M14.31 16H2.83\"/><path d=\"m16.62 12-5.74 9.94\"/>"};
function glyph(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+glyphs[k]+'</svg>'}
for(const e of document.querySelectorAll('i[data-glyph]'))e.innerHTML=glyph(e.dataset.glyph)

const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="'+(k==='dots'?3:1.8)+'" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
qa('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i))
const txt=(id,s)=>$(id).textContent=s, listen=(id,fn)=>$(id).addEventListener('click',fn),pressed=(id,v)=>$(id).setAttribute('aria-pressed',!!v),link=(tag,t,cls='')=>{const l=document.createElement(tag);l.className=cls;l.textContent=t;return l},clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
const roman=['','一','二','三','四','五'],storeKey='torras-pudding-hearts-1',dialog=$('modal'),draw=$('drawer'),shelf=$('studio'),canvas=$('canvas'),library=$('grid'),picture=$('art')
let cards=[],swatches=[],id='',controller,desk,view,hasColor=false,closed=false,toastTimer,sourceList,hearts=new Set(),lastStrip='',frame=0,goTimer,relax,modelAt=0,focused=false
try{hearts=new Set(JSON.parse(localStorage.getItem(storeKey)||'[]'))}catch{}
const selected=()=>window.files.get(id)
const notice=m=>{clearTimeout(toastTimer);txt('notice',m);toastTimer=setTimeout(()=>txt('notice',''),2100)}
const pause=()=>{if(frame)cancelAnimationFrame(frame);frame=0}
const schedule=()=>{if(!frame&&!document.hidden&&!dialog.open&&!draw.open)frame=requestAnimationFrame(redraw)}
let previewWait
function previewIfNeeded(t){
 clearTimeout(previewWait)
 const p=$('poster'),c=window.files?.get(id)
 if(!c?.model||t==='ready'){p.hidden=true;p.removeAttribute('src');return}
 const path='still/'+c.model+'.webp'
 if(p.getAttribute('src')!==path){p.hidden=true;p.removeAttribute('src')}
 const show=()=>{
  if(selected()?.id!==c.id||shelf.dataset.state==='ready')return
  p.onerror=()=>{p.hidden=true}
  p.onload=()=>{if(selected()?.id===c.id&&shelf.dataset.state!=='ready')p.hidden=false}
  p.src=path
 }
 if(t==='loading')previewWait=setTimeout(show,320)
 else if(['fail','lost'].includes(t))show()
}
function status(t,s='',canRetry=false){for(const k of ['viewbar','rotate','more','less','focus'])$(k).inert=t!=='ready';$('viewbar').classList.toggle('waiting',t!=='ready');shelf.dataset.state=t;updateBrowserState(t);txt('msg',s);previewIfNeeded(t);$('retry').hidden=!canRetry;$('tuning').hidden=t!=='ready'&&t!=='loading';$('tuning').inert=t!=='ready';$('tuning').style.opacity=t==='loading'?'.45':'';$('tuning').style.pointerEvents=t==='loading'?'none':'';$('large').disabled=$('viewHome').disabled=t!=='ready'}
function showModal(title,kind){endOrbit();cameraSheet(false);const box=$('content');box.replaceChildren();dialog.dataset.view=kind;txt('caption',title);dialog.showModal();box.scrollTop=0;return box}
qa('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.onclick=e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}}
 d.onclose=()=>{if(d===draw){library.replaceChildren();}else $('content').replaceChildren();schedule()}
})
const measures=new WeakMap(),bounds=framer(),ext=new Float64Array(4),hot=new WeakMap()
let lastMeasure=null,dragging=false,renderCount=0,totalFallback=0
function fit(scene,o,w,h){
 let lastMeasure=measures.get(scene)
 const key=[o.az,o.el,o.pins,o.cord,o.spread,o.fizz,o.lens,o.power].join('/')
 if(lastMeasure?.id!==scene.id||lastMeasure.key!==key){
   const a=o.az*Math.PI/180,b=o.el*Math.PI/180
   const R=[Math.cos(a),Math.sin(a),0],U=[-Math.sin(a)*Math.sin(b),Math.cos(a)*Math.sin(b),Math.cos(b)]
   const meshes=[]
   for(const m of scene.objs)if(m.visible){
     m.updateMatrix()
     let e=hot.get(m)
     if(!e){e={p:m.geometry.attributes.position.array,m:m.matrix.elements};hot.set(m,e);bounds.prep(e.p)}
     meshes.push(e)
   }
   totalFallback+=bounds.frame(meshes,R,U,ext,Infinity)
   const [l,r,low,high]=ext
   lastMeasure={id:scene.id,key,center:R.map((v,i)=>v*(l+r)/2+U[i]*(low+high)/2),width:r-l,height:high-low};measures.set(scene,lastMeasure)
 }
 const inset=w<442?.82:.815
 const maxY=Math.max(140,h-(h<460?111:134))
 const mm=Math.max(lastMeasure.width/(w*inset),lastMeasure.height/maxY)
 o.target=focused?scene.s.focus.slice(0,3):lastMeasure.center
 o.mm=mm/o.zoom
}
function firstPose(k){
 if(/^F1[23]-/.test(k)||k==='R1-12')return{az:26,el:-47}
 if(/^F15-/.test(k))return{az:25,el:-39,pins:90}
 if(k==='F14-2')return{az:-40,el:24,pins:90}
 if(k==='C26-1')return{az:42,el:26,pins:90}
 if(k==='C26-2')return {az:32,el:43,pins:90}
 if(/^(C25|D18|F09|F10|F11|H16|H17|H18)-/.test(k)||k==='C29-2')return{az:34,el:31,cord:true}
 if(/^G20-/.test(k))return{az:26,el:13}
 if(/^E1[34]-/.test(k))return{az:31,el:13}
 if(k==='R1-02'||k==='R1-05')return{az:30,el:43}
 return{az:32,el:28}
}
function defaults(spec){
 return {az:32,el:28,zoom:1,mm:.32,target:[0,0,16],lighting:0,pins:0,cord:false,spread:0,fizz:true,mono:false,color:null,opacity:.65,power:clamp(spec?.read??86,1,99),lens:null,fit,...firstPose(spec?.id)}
}
function redraw(){
 frame=0
 if(!desk?.ready||desk.id!==id||!view||document.hidden||dialog.open||draw.open||closed)return
 const n=canvas.clientWidth*canvas.clientHeight, light=reduceQuality||dragging
 if(desk.renderer.soft)desk.renderer.quick=light;if(buddy?.renderer?.soft)buddy.renderer.quick=light
 const r=Math.min(devicePixelRatio||1,light?1.16:2.25,Math.sqrt((light?710000:2048000)/Math.max(1,n)))
 if(!Number.isFinite(r)||!n)return
 try{
   if(buddy?.ready&&!document.body.classList.contains('big'))drawPair(view,r)
   else desk.draw(view,r)
   renderCount++;renderGlance()
   $('inspectHint').hidden=!focused
   if(focused){txt('inspectTitle',desk.s.focus[6]);txt('inspectNote',desk.s.hint);$('focus').lastElementChild.textContent='看整体'}
   else $('focus').lastElementChild.textContent='看细节'
   if(shelf.dataset.state!=='ready'){status('ready');shelf.dataset.id=id;modelAt=performance.now();document.title=selected().t+' · '+id+' | 小布丁三维设计册'}
 }catch(e){failure(e)}
}
const reduceQuality=(navigator.deviceMemory&&navigator.deviceMemory<=2)||false
function activeDraw(){dragging=true;schedule();clearTimeout(relax);relax=setTimeout(()=>{dragging=false;schedule()},130)}
function setHome(){
 endOrbit();cameraSheet(false)
 focused=false;const {az,el}=firstPose(id);Object.assign(view,{az,el,zoom:1});pressed('focus',false);schedule()
}
function scale(z){if(!view)return;view.zoom=clamp(z,.55,3.1);activeDraw()}
function spin(dx,dy){if(!view)return;view.az=(view.az-dx*.43)%360;view.el=clamp(view.el+dy*.39,-89.95,89.95);activeDraw()}
function focus(){
 endOrbit();cameraSheet(false)
 if(!desk?.ready)return
 if(focused){setHome();return}
 const q=desk.s.focus
 if(!q)return
 if(/取线|拉出线|拉出.*线头|放出线/.test(desk.s.hint))view.cord=true
 if(/展开插脚|翻开.*插脚|插脚展开|翻脚后|切换到翻脚|切到翻脚/.test(desk.s.hint))view.pins=90
 controls()
 focused=true;pressed('focus',true);view.az=q[3];view.el=q[4];view.zoom=q[5];schedule()
}
const points=new Map(),gap=()=>{const [a,b]=Array.from(points.values());return Math.hypot(a.x-b.x,a.y-b.y)}
function bindTouch(canvas){
canvas.onpointerdown=e=>{if(e.button!==0||!view)return;canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY})}
canvas.onpointermove=e=>{
 const p=points.get(e.pointerId)
 if(!p||!view)return
 const prev=points.size===2?gap():0,dx=e.clientX-p.x,dy=e.clientY-p.y
 p.x=e.clientX;p.y=e.clientY
 if(prev>2&&gap()>2)scale(view.zoom*gap()/prev)
 else if(points.size===1)spin(dx,dy)
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>points.delete(e.pointerId)
canvas.addEventListener('wheel',e=>{if(!view)return;e.preventDefault();scale(view.zoom*Math.exp(-clamp(e.deltaY,-90,90)*.0027))},{passive:false})
canvas.ondblclick=()=>setHome()
canvas.onkeydown=e=>{
 if(!view)return
 const shift={ArrowLeft:[20,0],ArrowRight:[-20,0],ArrowUp:[0,20],ArrowDown:[0,-20]}[e.key]
 if(shift)spin(...shift)
 else if(['+','='].includes(e.key))scale(view.zoom*1.13)
 else if(e.key==='-')scale(view.zoom/1.13)
 else if(e.key==='Home')setHome()
 else return
 e.preventDefault();e.stopPropagation()
}
}
bindTouch(canvas)
canvas.addEventListener('webglcontextlost',e=>{if(freshPose())queuedView={id,v:packView()};endOrbit();e.preventDefault();closed=true;pause();controller?.abort();status('lost','图形资源已暂停，正在恢复。',true)})
canvas.addEventListener('webglcontextrestored',()=>{closed=false;desk?.clear();startModel()})
function resize(){if(desk?.ready)schedule()}
if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas)
window.addEventListener('resize',resize)
let idle
function release(){
 if(freshPose())queuedView={id,v:packView()}
 endOrbit()
 if(!desk)return
 controller?.abort();pause();if(buddyWanted)stopPair(true);desk.version++;desk.clear();lastMeasure=null;desk.renderer.setSize(2,2,false);desk.renderer.clear()
}
function pageVisibility(hidden){
 clearTimeout(idle)
 if(hidden){endOrbit();pause();idle=setTimeout(()=>{release();status('loading','正在恢复模型')},60000)}
 else if(desk?.ready)schedule()
 else if(selected()?.model&&!closed)startModel()
}
document.addEventListener('visibilitychange',()=>pageVisibility(document.hidden))
function zoomRoom(force){
 cameraSheet(false)
 document.body.classList.toggle('big',force)
 const on=document.body.classList.contains('big')
 const btn=$('large')
 btn.title=on?'退出放大':'放大模型';btn.setAttribute('aria-label',btn.title)
 btn.firstElementChild.innerHTML=icon(on?'close':'expand');if(on)canvas.focus({preventScroll:true});schedule()
}
listen('large',()=>zoomRoom(!document.body.classList.contains('big')))
listen('focus',focus);listen('more',()=>scale(view.zoom*1.2));listen('less',()=>scale(view.zoom/1.2));listen('viewHome',setHome)
function failure(e){
 if(e.name==='AbortError')return
 pause();status('fail',desk?'模型暂时打不开，可重试或先看草图。':'三维资源暂未加载，仍可浏览草图和预览。',true)
 if(buddyWanted)stopPair();if(!desk||document.body.classList.contains('big'))zoomRoom(false)
 console.warn('Viewer',e.message)
}
async function startModel(){
 const k=id
 if(!selected()?.model){status('none','这款的 3D 正在制作中，先看看设计草图。');return}
 controller?.abort();controller=new AbortController()
 const {signal}=controller
 status('loading','正在载入 '+k)
 const timeout=setTimeout(()=>{if(!signal.aborted&&id===k){controller.abort();failure(Error('timeout'))}},22000)
 try{
   if(!window.Pudding&&document.readyState!=='complete')await new Promise(done=>window.addEventListener('load',done,{once:true}))
   if(signal.aborted)return
   if(!desk){const v=await createViewer(canvas,signal);if(signal.aborted){v.dispose();return}desk=v}
   await desk.use(k,signal)
   if(signal.aborted||id!==k||desk.id!==k)return
   focused=false;lastMeasure=null;view=defaults(desk.s)
   setup()
   if(buddyWanted&&!buddy)openPair(buddyWanted)
   if(buddyWanted){$('focus').hidden=true;txt('modelCap',id+' · '+selected().t);if(buddy?.ready)showDelta()}
   if(queuedView?.id===id){applyLook(queuedView.v);queuedView=null}
   renderGlance();renderLooks()
   schedule()
 }catch(e){if(id===k&&!signal.aborted)failure(e)}
 finally{clearTimeout(timeout)}
}
listen('retry',()=>{if(closed||!cards.length||!window.Pudding){location.reload();return}startModel()})
const sliders=[['opacity','透盖透明度',0,100,'%'],['lighting','打光角度',-180,180,'°'],['pins','插脚角度',0,90,'°'],['spread','分层距离',0,39,' mm'],['power','显示电量',0,99,'%']]
const colorStyle=c=>'linear-gradient(140deg,#'+c.hi+',#'+c.lo+' 74%)'
function palette(){
 const s=desk.s
 return [{key:'original',title:'原稿色',lo:s.low,hi:s.hi},...swatches]
}
function colorBtn(c,full){
 const l=link('button','',full?'':'swatch')
 l.type='button';l.title=c.title;l.setAttribute('aria-label',c.title)
 l.setAttribute('aria-pressed',c.key===(view.color?.key||'original'))
 l.style.setProperty('--color',colorStyle(c))
 if(full)l.append(link('span',''),document.createTextNode(c.title))
 l.onclick=()=>{if(!view)return;toneFlip=null;view.mono=false;if(view.lens==='bare')view.lens=null;controls();view.color=c.key==='original'?null:c;paintColors();if(full)dialog.close();schedule();notice(c.title)}
 return l
}
function paintColors(){syncEditor()
 const colors=palette(),q=[0,2,3,4,5,8].map(i=>colors[i]).filter(Boolean)
 const index=innerWidth<=415||innerWidth>980&&innerWidth<1091||innerWidth>=740&&innerWidth<901?4:5
 if(view.color&&!q.slice(0,index+1).includes(view.color))q[Math.min(index,q.length-1)]=view.color
 $('swatches').replaceChildren(...q.map(c=>colorBtn(c,false)))
}
function controls(){
 const wire=$('cord').lastElementChild,plug=$('pins').lastElementChild
 wire.textContent=view.cord?'收线':'取线';plug.textContent=view.pins?'收脚':'翻脚'
 $('split').lastElementChild.textContent=view.spread?'合拢':'分层'
 for(const k of ['cord','pins','split','details'])pressed(k,k==='pins'?view.pins>0:k==='split'?view.spread>0:k==='details'?view.fizz:view.cord)
 for(const e of qa('[data-finish]'))e.setAttribute('aria-pressed',e.dataset.finish===(view.mono?'mono':view.lens||'clear'))
 for(const [k,,,,unit] of sliders){
   const value=Math.round(view[k]*(k==='opacity'?100:1))
   const input=$(k+'Range')
   if(!input)continue
   input.value=value;txt(k+'N',value+unit);input.setAttribute('aria-valuetext',value+unit)
   input.disabled=k==='opacity'&&view.lens==='bare'
 }
}
function setup(){
 const spec=desk.s,r=$('ranges')
 r.replaceChildren()
 hasColor=spec.parts.some(o=>o.mat==='glass')
 $('details').hidden=!spec.parts.some(o=>['ribs','bubble'].includes(o.mat))&&spec.early!=='rib'
 qa('[data-finish]').forEach(e=>e.hidden=!hasColor&&['bare','matte'].includes(e.dataset.finish))
 $('focus').hidden=!spec.focus?.length;pressed('focus',false)
 $('focus').title=spec.focus?.[6]||'看细节'
 for(const [k,title,min,max,unit] of sliders){
   if(k==='power'&&!byFeature[buddyWanted]&&!spec.parts.some(p=>['lamp','digit'].includes(p.mode))||k==='opacity'&&!hasColor)continue
   const l=link('label','','range'),input=link('input',''),out=link('output','')
   input.type='range';input.id=k+'Range';out.id=k+'N';out.setAttribute('for',input.id)
   input.min=min;input.max=max;input.step=1;input.setAttribute('aria-label',title)
   input.oninput=()=>{if(k==='power')view.powerChosen=true;view[k]=Number(input.value)/(k==='opacity'?100:1);controls();activeDraw()}
   l.append(link('span',title),out,input);r.appendChild(l)
 }
 paintColors();controls()
}
for(const k of ['cord','pins','split','details'])listen(k,()=>{
 if(!view)return
 if(k==='pins'){view.pins=view.pins?0:90
   if(desk.s.hingeAxis?.[0]){view.az=143;view.el=20}
   if(!['C26-1','F14-2'].includes(id)&&!desk.s.hingeAxis?.[0]){
    if(view.pins&&view.el>0)view.el=-25
    else if(!view.pins&&view.el===-25)view.el=firstPose(id).el
   }
 }
 if(k==='cord')view.cord=!view.cord
 if(k==='split'){view.spread=view.spread?0:25;if(view.spread&&Math.abs(view.el)>45)view.el=Math.sign(view.el)*22}
 if(k==='details')view.fizz=!view.fizz
 if(focused&&k!=='details'){focused=false;view.zoom=1;pressed('focus',false)}
 controls();schedule()
})
qa('[data-finish]').forEach(el=>el.onclick=()=>{
 const k=el.dataset.finish;view.mono=k==='mono';view.lens=['bare','matte'].includes(k)?k:null;controls();schedule()
})
listen('adjust',()=>{setTintPanel(false);
 const panel=$('settings');panel.hidden=!panel.hidden
 $('adjust').setAttribute('aria-expanded',!panel.hidden)
 if(!panel.hidden)requestAnimationFrame(()=>alignPanel(panel))
})
listen('reset',()=>{toneFlip=null;view=defaults(desk.s);setHome();paintColors();controls();notice('已恢复原稿配色和视角')})
const artURL=k=>'s/'+k+'.webp',entryLine=c=>c.no+' · '+c.id+' '+c.t
function makeCard(c,mini){
 const b=link('button','','card'),img=new Image()
 b.dataset.id=c.id;b.title=entryLine(c);b.setAttribute('aria-label',entryLine(c))
 const n=Number(c.no)-1,thumb=link('span','','thumb')
 img.loading='lazy';img.decoding='async';img.alt='';img.fetchPriority='low';img.src='thumbs/'+Math.floor(n/12)+'.webp'
 img.style.left=(-100*(n%4))+'%';img.style.top=(-100*(Math.floor(n/4)%3))+'%';thumb.append(img)
 b.setAttribute('aria-current',c.id===id)
 b.append(thumb,link('small',c.no+' · '+c.id),link('b',c.t))
 if(!c.model&&!mini)b.append(link('u','草图'))
 if(hearts.has(c.id)){const fav=link('em','');fav.innerHTML=icon('heart');b.append(fav)}
 b.onclick=()=>{const pick=choosing&&draw.open;if(draw.open){rememberBoard();draw.close()}choosing=false;if(pick)openPair(c.id);else go(c.id);window.scrollTo({top:0})}
 return b
}
function markFavorite(){
 pressed('like',hearts.has(id))
 $('like').title=hearts.has(id)?'移出收藏':'收藏本款';$('like').setAttribute('aria-label',$('like').title)
 txt('favCount',hearts.size||'')
}
let page=1,savedOnly=false
const batch=20
function display(){
 const matches=matchCards()
 const n=Math.max(1,Math.ceil(matches.length/batch))
 page=clamp(page,1,n)
 txt('libraryTitle',choosing?'选对比款':savedOnly?'我的收藏':'全部设计')
 txt('hits',matches.length+' 款设计');drawJump(n);$('beforePage').disabled=page<=1;$('afterPage').disabled=page>=n
 pressed('filterHeart',savedOnly)
 library.replaceChildren(...matches.slice((page-1)*batch,page*batch).map(c=>galleryPick(c)))
 if(!matches.length)library.append(link('p',savedOnly&&!hearts.size?'点一下喜欢的款式旁边的爱心，就能在这里找到它。':'没有找到匹配的设计，试试其他图号或关键词。','empty'))
 updatePairCount();$('gridScroll').scrollTop=0
}
function openLibrary(favorites=false,rd=0,pair=false){
 openingBoard(favorites,rd,pair)
}
for(const k of ['query','category','topic'])$(k).oninput=()=>{page=1;display()}
listen('filterHeart',()=>{savedOnly=!savedOnly;page=1;display()})
listen('beforePage',()=>{page--;display()});listen('afterPage',()=>{page++;display()})
listen('browse',()=>openLibrary());listen('saved',()=>openLibrary(true))
listen('allLink',()=>openLibrary(false,selected()?.round||0))
listen('like',()=>{
 if(!id)return
 if(hearts.has(id))hearts.delete(id);else hearts.add(id)
 markFavorite();film();refreshRail()
 try{localStorage.setItem(storeKey,JSON.stringify([...hearts]));notice(hearts.has(id)?'已收藏在这台设备':'已移出收藏')}
 catch{notice('浏览器限制了保存，本次浏览期间有效')}
})
function film(){
 const c=selected(),a=cards.filter(x=>x.round===c.round),k=a.findIndex(x=>x.id===id)
 const i=clamp(k-2,0,Math.max(0,a.length-8))
 $('strip').replaceChildren(...a.slice(i,i+8).map(x=>makeCard(x,true)))
 txt('filmTitle','第'+roman[c.round]+'轮 · 更多设计');$('strip').scrollLeft=0
}
function paper(k=id){
 const ref=window.files.get(k)
 if(!ref)return
 const b=showModal(k+'   '+ref.t,'art'),img=new Image()
 img.src=artURL(k);img.alt=ref.t+'设计原稿';b.append(img)
}
for(const k of ['artOpen','paperOpen','mini'])listen(k,()=>paper())
listen('originBtn',()=>{
 const b=showModal('设计起点','origin'),img=new Image()
 img.src='O01.webp';img.alt='设计师最初的两款蓝笔手稿';img.className='origin'
 const route=link('button','看「折流入底」','navlink')
 route.onclick=()=>{dialog.close();go('G31-3')}
 b.append(link('p','小布丁把充电头、5000 mAh 充电宝和一根自带线放进一只小巧的圆角白壳里。五轮草图都从一个问题出发，怎么让三个功能装在一起，看上去依然轻巧？'),img,link('h3','让一滴橙顺着外壳流下来'),link('p','设计师画下了两种走向。左边用白壳托住一滴橙，右边让橙色在转角收窄，再沿底边铺开。转一转模型，就能看到这条线如何从顶面绕到底面。'),route)
 const list=link('details',''),title=link('summary','灵感与参考出处')
 list.append(title);b.appendChild(list)
 list.ontoggle=async()=>{
   if(!list.open||list.children.length>1)return
   try{
    sourceList=sourceList||await (await fetch('sources.json')).json()
    if(!list.isConnected)return
    for(const [by,t,url] of sourceList){
     const a=link('a',by+' · '+t+'  ↗');a.target='_blank';a.rel='noreferrer noopener';a.href=url;list.append(a)
    }
   }catch{list.append(link('p','暂时无法读取出处，请重新打开。'))}
 }
})
let buddy=null,buddyPending=null,buddyWanted='',buddyEpoch=0,choosing=false
function routeRef(){return buddyWanted&&buddyWanted!==id?'~'+buddyWanted:''}
function noteRoute(){
 if(!id)return
 const hash='#'+id+routeRef();if(location.hash.split('!')[0]===hash&&location.hash.includes('!'))return
 if(location.hash!==hash)try{history.replaceState(null,'',hash)}catch{location.hash=hash}
}
function stopPair(remember=false){
 $('difference').hidden=true;correctHeading(false)
 buddyEpoch++;buddyPending?.abort();buddyPending=null
 if(buddy){const c=buddy.canvas;buddy.dispose();c.remove();buddy=null}
 $('refStage').replaceChildren()
 $('refPane').hidden=true;$('paper').hidden=false
 $('spread').dataset.mode='pair';pressed('compare',false)
 $('compare').title='两款对比';$('compare').setAttribute('aria-label','两款对比')
 $('focus').hidden=!desk?.s?.focus
 $('modelCap').textContent='3D 模型'
 if(!remember){buddyWanted='';noteRoute();correctHeading(false);pairPower()}
 schedule()
}
async function openPair(k){
 if(!k||k===id||!window.files.get(k)?.model||!selected()?.model)return
 stopPair(true)
 buddyWanted=k;noteRoute();const epoch=buddyEpoch
 const label=window.files.get(k),panel=$('refPane')
 $('paper').hidden=true;panel.hidden=false;$('spread').dataset.mode='duo'
 txt('refLabel',k+' · '+label.t);txt('modelCap',id+' · '+selected().t)
 txt('refStatus','正在载入 '+k);$('refStatus').hidden=false
 $('focus').hidden=true
 pressed('compare',true);$('compare').title='结束对比';$('compare').setAttribute('aria-label','结束对比')
 const c=document.createElement('canvas')
 c.id='reference';c.tabIndex=0;c.setAttribute('aria-label','对比款，拖动任一模型可同步旋转')
 $('refStage').append(c)
 const abort=buddyPending=new AbortController()
 const limit=setTimeout(()=>abort.abort(),22000)
 try{
   if(view&&focused)setHome()
   const second=await createViewer(c,abort.signal);if(abort.signal.aborted||epoch!==buddyEpoch){second.dispose();return}buddy=second
   c.addEventListener('webglcontextlost',()=>{if(buddy?.canvas===c){stopPair();notice('对比已关闭，可重新选择')}})
   bindTouch(c)
   await buddy.use(k,abort.signal)
   if(epoch!==buddyEpoch||!buddy?.ready)return
   $('refStatus').hidden=true;showDelta()
   schedule()
 }catch(e){
   if(epoch!==buddyEpoch)return
   stopPair();notice('无法载入对比款，请重新选择')
 }finally{clearTimeout(limit)}
}
function drawPair(o,r){
 const ref=buddy.canvas
 const active={...o,fit:null},other={...o,fit:null}
 desk.paint(active);buddy.paint(other)
 fit(desk,active,canvas.clientWidth,canvas.clientHeight)
 fit(buddy,other,ref.clientWidth,ref.clientHeight)
 other.mm=active.mm=Math.max(other.mm,active.mm)
 const ratio=Math.min(r,Math.sqrt(1060000/Math.max(1,canvas.clientWidth*canvas.clientHeight)))
 buddy.draw(other,ratio)
 desk.draw(active,ratio)
}
function chooseRef(){
 if(!selected()?.model)return
 openLibrary(false,0,true)
}
listen('compare',()=>{if(buddyWanted)stopPair();else chooseRef()})
listen('stopRef',()=>stopPair());listen('changeRef',chooseRef)
listen('refArt',()=>paper(buddyWanted));listen('currentArt',()=>paper(id))
// Every list is a view over the same numbered designs. Only two models can be active.
const picks='H19-2 G31-3 A05-1 F10-1 E07-3 C26-2 H21-3 G20-3 R1-01 H30-3 G16-4 F12-1 B06-4 A04-1 H17-1'.split(' ')
const pickLabels=['看电量','看包角','看叠色','看取线','看顶面','看插脚','看数字','看侧影','看原型','看折光','看肩部','看底部','看分色','看凹面','看握感']
const within=(k,root=document)=>root.querySelector(k)
const makeAction=(label,iconName='',cls='',fn)=>{const b=link('button','',cls);b.type='button';b.title=label;b.setAttribute('aria-label',label);if(iconName)b.innerHTML=glyph(iconName);else b.textContent=label;b.onclick=fn;return b}
const localRead=(key)=>{try{const list=JSON.parse(localStorage.getItem('pudding-v3-'+key)||'[]');return Array.isArray(list)?list:[]}catch{return[]}}
function localSave(key,list){try{localStorage.setItem('pudding-v3-'+key,JSON.stringify(list));return true}catch{return false}}
const validKey=k=>window.files?.has(k)===true
const rowData=k=>window.files?.get(k)
const railLoader=typeof IntersectionObserver==='function'?new IntersectionObserver(items=>{
   for(const {target, isIntersecting} of items)if(isIntersecting&&target.isConnected&&target.dataset.thumb){
      target.src=target.dataset.thumb;delete target.dataset.thumb;railLoader.unobserve(target)
   }
 },{rootMargin:'55px 80px'}):null
const pickPicture=(c,cls='')=>{const img=new Image();img.className=cls;img.alt='';img.loading='lazy';img.decoding='async';img.fetchPriority='low'
 img.onerror=()=>{img.onerror=null;img.src=artURL(c.id)}
 const path='still/'+c.model+'.webp'
 if(cls==='pickRender'&&railLoader){
  img.dataset.thumb=path;railLoader.observe(img)
 }else img.src=path
 return img}
let route='select',recent=localRead('recent').filter(k=>typeof k==='string').slice(0,24),incoming=[],listMem=[],railSignature='',held=false
let queuedView=null,orbit=0,orbitClock=0,angleFrame=0,glanceKey='',angleChoice='',galleryFormat='art',boardState=null,stepSet=[]
const choiceIDs=new Set()
function rememberMove(k){recent=[k,...recent.filter(v=>v!==k&&validKey(v))].slice(0,24);localSave('recent',recent)}
function related(){
 const a=selected()
 if(!a)return []
 return cards.filter(c=>c.id!==a.id).map(c=>[c.id,
    (c.group===a.group?82:0)+c.pt.filter(p=>a.pt.includes(p)).length*23+(c.id.split('-')[0]===a.id.split('-')[0]?35:0)+
    (c.round===a.round?2:0)+Math.min(14,[...new Set(a.t+a.idea)].filter(t=>/[\u4e00-\u9fff]/.test(t)&&!('的与是从了一在把到里个面和'.includes(t))&&c.idea.includes(t)).length*1.85)
  ]).sort((a,b)=>b[1]-a[1]).slice(0,18).map(i=>i[0])
}
function pickIDs(){
 if(route==='heart')return [...hearts].reverse().filter(validKey)
 if(route==='list')return incoming.filter(validKey)
 if(route==='recent')return recent.filter(validKey)
 if(route==='near')return listMem.filter(validKey)
 return picks.filter(validKey)
}
function switchRoute(k,reset=true){
 if(k==='near'&&(reset||!listMem.length))listMem=[id,...related()]
 if(k==='recent')stepSet=recent.filter(validKey);route=k;refreshRail(reset);if(id)titleLinkChange()
}
function refreshRail(reset=false){
 if(!id)return
 const items=pickIDs(),p=$('picklist'),old=p.scrollTop,left=p.scrollLeft
 qa('#routes button').forEach(b=>{
   b.setAttribute('aria-pressed',b.dataset.route===route)
   if(b.dataset.route==='heart')b.textContent='收藏'+(hearts.size?' '+hearts.size:'')
   if(b.dataset.route==='list')b.hidden=!incoming.length
 })
 const limited=items.slice(0,40)
 const signature=route+'|'+limited.join('/')+'|'+items.length+'|'+[...hearts].join('/')
 if(signature===railSignature){
   for(const div of qa('.quickItem',p)){
      const selected=div.dataset.key===id
      div.classList.toggle('isActive',selected);div.querySelector('.quickPick').setAttribute('aria-current',selected)
   }
   if(reset)p.scrollTop=p.scrollLeft=0
   return
 }
 railSignature=signature;railLoader?.disconnect()
 p.replaceChildren(...limited.map((k,t)=>{
   const c=rowData(k),div=link('div','','quickItem');div.dataset.key=k;div.classList.toggle('isActive',k===id)
   const card=makeAction(c.id+' '+c.t,'','quickPick',()=>{go(k);window.scrollTo({top:0,behavior:'instant'})})
   const label=link('span','','pickInfo');label.append(link('small',c.id),link('b',c.t))
   if(route==='select'){const note=pickLabels[picks.indexOf(k)];card.title=c.id+' '+c.t+' · '+note}
   card.setAttribute('aria-current',k===id)
   card.replaceChildren(pickPicture(c,'pickRender'),label)
   const star=makeAction((hearts.has(k)?'移出收藏 ':'收藏 ')+k,'Heart','pinHeart',()=>{heartSwitch(k)})
   star.setAttribute('aria-pressed',hearts.has(k))
   div.append(card,star);return div
 }))
 if(!items.length){
  const q=link('div','','emptyRail');q.append(link('b','先挑几款喜欢的'),link('p','在图册点爱心，喜欢的款式就能在这里一起看。'),makeAction('去图册挑选','','smallLink',()=>openLibrary()))
  p.append(q)
 }
 if(items.length>limited.length)p.append(makeAction('查看全部 '+items.length+' 款','','smallLink',()=>route==='list'?receiveAll():openLibrary(true)))
 p.scrollTop=reset?0:old;p.scrollLeft=reset?0:left
 $('shareList').disabled=!hearts.size
 $('pairPicks').disabled=hearts.size<2
 $('pairPicks').title=hearts.size<2?'收藏两款即可对比':'从收藏里对比两款'
 $('rail').classList.toggle('hasHearts',hearts.size>0)
}
function browseQueue(delta){
 const ks=stepSet.length&&stepSet.includes(id)?stepSet:route==='select'?[]:pickIDs()
 if(ks.length<2||!ks.includes(id))return false
 const index=ks.indexOf(id)
 go(ks[(index+ks.length+delta)%ks.length]);return true
}
function heartSwitch(k){
 const next=!hearts.has(k)
 if(next)hearts.add(k);else hearts.delete(k)
 let saved=true
 try{localStorage.setItem(storeKey,JSON.stringify([...hearts]))}catch{saved=false}
 markFavorite();film();refreshRail()
 if(draw.open){
  const y=$('gridScroll').scrollTop
  if(savedOnly){display();$('gridScroll').scrollTop=y}
  else qa('.gridHeart',library).filter(b=>b.dataset.key===k).forEach(b=>{b.setAttribute('aria-pressed',next);b.setAttribute('aria-label',(next?'移出收藏 ':'收藏 ')+k);b.title=b.getAttribute('aria-label')})
  updatePairCount()
 }else if(!saved||!next)notice(saved?'已移出收藏':'本次浏览期间有效')
}
qa('#routes button').forEach(b=>b.onclick=()=>{stepSet=[];switchRoute(b.dataset.route)})
listen('railFold',()=>document.body.classList.add('slim'))
listen('railUnfold',()=>document.body.classList.remove('slim'))
function galleryPick(c){
 const b=makeCard(c,false),item=link('div','','gridPick')
 const t=b.querySelector('.thumb')
 b.querySelector('em')?.remove()
 if(galleryFormat==='model'){t.classList.add('modelPic');t.replaceChildren(pickPicture(c))}
 const pick=makeAction((hearts.has(c.id)?'移出收藏 ':'收藏 ')+c.id,'Heart','gridHeart',()=>heartSwitch(c.id))
 pick.dataset.key=c.id;pick.setAttribute('aria-pressed',hearts.has(c.id))
 const cmp=makeAction('对比选择 '+c.id,'Layers2','gridCompare',()=>{
   if(choiceIDs.has(c.id))choiceIDs.delete(c.id)
   else {if(choiceIDs.size===2)choiceIDs.delete([...choiceIDs][0]);choiceIDs.add(c.id)}
   updatePairCount()
 })
 cmp.dataset.key=c.id;cmp.hidden=choosing
 const next=b.onclick
 b.onclick=()=>{
   if(!choosing){const a=boardMatches();stepSet=($('query').value||$('category').value!=='0'||$('topic').value||savedOnly||receivedOnly)?a.map(v=>v.id):[]}
   next()
 }
 item.append(b,pick,cmp);return item
}
function boardMatches(){return matchCards()}
function updatePairCount(){
 const items=[...choiceIDs];updateLibraryTools()
 qa('.gridCompare',library).forEach(el=>{
   const active=items.includes(el.dataset.key)
   el.setAttribute('aria-pressed',active)
   el.innerHTML=active?'<b>'+(1+items.indexOf(el.dataset.key))+'</b>':glyph('Layers2')
 })
 $('selectedPair').hidden=!items.length||choosing
 $('selectedPair').disabled=items.length!==2
 txt('selectedPair',items.length===2?'对比这两款':'再选 1 款')
 txt('filterHeart', '收藏'+(hearts.size?' '+hearts.size:''))
 $('filterHeart').insertAdjacentHTML('afterbegin',icon('heart'))
}
function switchPictures(fmt){
 galleryFormat=fmt;pressed('photoSketch',fmt==='art');pressed('photoStill',fmt==='model')
 const y=$('gridScroll').scrollTop;display();$('gridScroll').scrollTop=y
}
listen('photoSketch',()=>switchPictures('art'));listen('photoStill',()=>switchPictures('model'))
function openingBoard(favorites,rd,pair){
 endOrbit();cameraSheet(false);choosing=pair;galleryHint(favorites,rd,pair);receivedOnly=false
 if(!pair&& !favorites&&!rd&&boardState){
   $('query').value=boardState.q;$('category').value=boardState.r;$('topic').value=boardState.t;page=boardState.p;savedOnly=boardState.savedOnly
 }else{
   page=1;savedOnly=favorites;$('query').value='';$('category').value=String(rd);$('topic').value=''
 }
 if(choosing)choiceIDs.clear()
 display();draw.showModal()
 if(!pair&&!favorites&&!rd&&boardState)$('gridScroll').scrollTop=boardState.y
}
function rememberBoard(){if(!choosing&&!savedOnly&&bookOrigin==='browse')boardState={q:$('query').value,r:$('category').value,t:$('topic').value,p:page,y:$('gridScroll').scrollTop,savedOnly}}
draw.addEventListener('cancel',rememberBoard)
draw.addEventListener('click',e=>{if(e.target===draw||e.target.closest('.close'))rememberBoard()},true)
function installPair(a,b){
 if(!validKey(a)||!validKey(b)||a===b)return
 endOrbit();stepSet=[]
 if(draw.open){rememberBoard();draw.close()}choosing=false
 if(buddyWanted)stopPair(true)
 buddyWanted=b
 go(a,false);noteRoute()
 if(view&&desk?.ready&&desk.id===id)openPair(b)
 window.scrollTo({top:0,behavior:'instant'})
}
listen('selectedPair',()=>{if(choiceIDs.size===2){const [a,b]=choiceIDs;choiceIDs.clear();installPair(b,a)}})
listen('pairPicks',()=>{
 const ids=[...hearts];if(ids.length===2)installPair(ids[1],ids[0]);else if(ids.length>2){openLibrary(true);choiceIDs.clear();updatePairCount()}
})
function showDelta(){lastCaption=''
 if(!buddy?.ready||!view||!rowData(buddyWanted))return
 const a=rowData(buddyWanted),b=selected()
 txt('aTitle',a.id+'  '+a.t);txt('aText',a.idea)
 txt('bTitle',b.id+'  '+b.t);txt('bText',b.idea)
 $('difference').hidden=false;correctHeading(true);pairPower();colorCaption()
}
listen('shapeOnly',()=>{if(view){view.mono=!view.mono;view.lens=null;controls();schedule()}})
listen('bothNative',()=>{if(view){toneFlip=null;view.mono=false;view.lens=null;view.color=null;view.opacity=.65;view.fizz=true;paintColors();controls();schedule()}})
listen('swapSides',()=>{if(!buddy?.ready||!view)return;queuedView={id:buddyWanted,v:packView()};installPair(buddyWanted,id)})
function cameraSheet(on){$('cameraChoices').hidden=!on;$('dragTip').setAttribute('aria-expanded',on)}
listen('dragTip',()=>cameraSheet($('cameraChoices').hidden))
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#dragTip,#cameraChoices'))cameraSheet(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')cameraSheet(false)})
function stopSwing(){
 if(angleFrame)cancelAnimationFrame(angleFrame)
 angleFrame=0
}
function endOrbit(){
 stopSwing()
 if(orbit)cancelAnimationFrame(orbit)
 orbit=0;orbitClock=0;pressed('rotate',false)
 const b=$('rotate')
 b.innerHTML=glyph('Rotate3d')+'<span>环视</span>';b.title='自动环视';b.setAttribute('aria-label',b.title)
}
function playOrbit(){
 if(orbit||angleFrame){endOrbit();schedule();return}
 if(!view||!desk?.ready)return
 if(focused)setHome()
 const b=$('rotate')
 pressed('rotate',true);b.innerHTML=glyph('Pause')+'<span>暂停</span>';b.title='停止环视';b.setAttribute('aria-label',b.title)
 function turn(t){
   if(!view||!desk?.ready||document.hidden||dialog.open||draw.open){endOrbit();return}
   const step=orbitClock?Math.min(66,t-orbitClock):0
   if(step>=32||!orbitClock){orbitClock=t;view.az=(view.az+step*.0225)%360;activeDraw()}
   orbit=requestAnimationFrame(turn)
 }
 orbit=requestAnimationFrame(turn)
}
listen('rotate',playOrbit)
for(const t of ['pointerdown','wheel','keydown'])document.addEventListener(t,e=>{if((orbit||angleFrame)&&e.target.closest('canvas,#tuning,#focus,#viewHome,#angles,#cameraChoices,#more,#less,#saveLook,#share'))endOrbit()},{capture:true,passive:true})
function moveToAngle(a,e){
 if(!view||!desk?.ready)return
 endOrbit();cameraSheet(false);focused=false;pressed('focus',false)
 const begin=performance.now(),v=view,raw=v.az,b=v.el,z=v.zoom
 const shift=((a-raw+540)%360+360)%360-180
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:380
 const tick=t=>{
   if(view!==v)return
   const k=duration?clamp((t-begin)/duration,0,1):1,u=(1-Math.cos(Math.PI*k))/2
   v.az=raw+u*shift;v.el=b+(e-b)*u;v.zoom=z+(1-z)*u
   if(k===1){v.az=a;angleFrame=0;schedule()}else{activeDraw();angleFrame=requestAnimationFrame(tick)}
 }
 tick(begin)
}
qa('[data-az]').forEach(b=>b.onclick=()=>moveToAngle(...b.dataset.az.split(',').map(Number)))
function renderGlance(){
 if(!view)return
 displayStatus()
 const pos=(((view.az%360)+360)%360).toFixed(2)+','+view.el.toFixed(2)
 if(glanceKey!==pos){
   glanceKey=pos
   const a=qa('[data-az]').find(b=>{const [x,y]=b.dataset.az.split(',').map(Number);return Math.abs(Math.sin((view.az-x)*Math.PI/360))<.0005&&Math.abs(y-view.el)<.1})?.dataset.az||'free'
   if(angleChoice!==a){angleChoice=a;qa('[data-az]').forEach(b=>b.setAttribute('aria-pressed',String(a===b.dataset.az)))}
 }
 if(!$('difference').hidden){
   pressed('shapeOnly',!!view.mono)
   pressed('bothNative',!view.mono&&!view.color&&!view.lens&&view.fizz&&view.opacity===.65)
 }
}

// Only public design IDs and finite display parameters travel in a shared URL.
let looks=localRead('looks')
const freshPose=(v=view)=>v&&view&&desk?.ready&&desk.id===id
function packView(){
 if(!freshPose())return ''
 const fin=view.mono?3:view.lens==='matte'?1:view.lens==='bare'?2:0
 const a=[1,swatches.findIndex(e=>e.key===view.color?.key)+1,Math.round(view.az*100),Math.round(view.el*100),Math.round(view.zoom*1000),Math.round(view.lighting),Math.round(view.pins),Number(view.cord),Math.round(view.spread),Number(view.fizz),fin,Math.round(view.opacity*100),Math.round(view.power),Number(focused&&!buddyWanted)]
 if(view.color?.custom){a[0]=2;return a.map(n=>n.toString(36)).join('.')+'.'+view.color.lo+'.'+Number(view.color.accent)}
 return a.map(n=>n.toString(36)).join('.')
}
function unpackView(code){
 if(!code||code.length>116||!/^[0-9a-z.-]+$/i.test(code))return
 const a=code.split('.');if(![14,16].includes(a.length)||!a.every(n=>/^-?[0-9a-z]{1,6}$/i.test(n)))return
 const own=a.length===16&&a[0]==='2'&&a[1]==='0'&&/^[a-f0-9]{6}$/i.test(a[14])&&/^[01]$/.test(a[15])
 if(!own&&(a.length!==14||a[0]!=='1'))return
 const [v,c,az,el,z,l,p,t,d,f,m,o,w,h]=a.map(n=>parseInt(n,36))
 if(![1,2].includes(v)||c<0||c>swatches.length||Math.abs(az)>72000||Math.abs(el)>9000||z<500||z>3110||Math.abs(l)>180||p<0||p>90||d<0||d>39||o<0||o>100||w<0||w>99||![0,1,2,3].includes(m)||[t,f,h].some(n=>n!==0&&n!==1))return
 return {color:own?customColor(a[14],a[15]==='1'):c?swatches[c-1]:null,az:az/100,el:el/100,zoom:z/1000,lighting:l,pins:p,cord:!!t,spread:d,fizz:!!f,mono:m===3,lens:m===1?'matte':m===2?'bare':null,opacity:o/100,power:w,detail:!!h}
}
function applyLook(code){
 const spec=unpackView(code);if(!spec||!freshPose())return false
 const {detail,...fields}=spec
 toneFlip=null;Object.assign(view,fields);view.powerChosen=true;focused=detail&&!!desk.s.focus&&!buddyWanted;pressed('focus',focused)
 paintColors();controls();renderGlance();schedule();return true
}
function summaryLook(v,hasPower=true){
 return [v.mono?'白模':v.color?.title||'原稿色',v.lens==='matte'?'雾面':v.lens==='bare'?'去透盖':'',v.cord?'取线':'',v.pins?'翻脚 '+Math.round(v.pins)+'°':'',v.spread?'分层 '+Math.round(v.spread)+' mm':'',hasPower?Math.round(v.power)+'%':''].filter(Boolean).join(' · ')
}
function encodeList(){
 const u=new Uint8Array(Math.ceil(cards.length/8))
 cards.forEach((c,i)=>{if(hearts.has(c.id))u[i>>3]|=1<<(i%8)})
 return btoa(String.fromCharCode(...u)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function unpackList(data){
 try{
  if(!data||data.length>128||!/^[A-Za-z0-9_-]+$/.test(data))return []
  const bytes=atob(data.replaceAll('-','+').replaceAll('_','/'))
  if(bytes.length!==Math.ceil(cards.length/8))return []
  return cards.filter((c,i)=>bytes.charCodeAt(i>>3)&(1<<(i%8))).map(c=>c.id)
 }catch{return[]}
}
function readLink(){
 let [names,code,packed]=location.hash.slice(1,405).split('!')
 const [key,pick]=names.toUpperCase().split('~')
 queuedView=validKey(key)&&unpackView(code)?{id:key,v:code}:null
 if(packed){
   const list=unpackList(packed)
   if(list.length){incoming=list;route='list';stepSet=list}
 }
 if(queuedView&&validKey(key)&&rowData(key).model)held=true
 return [key,pick]
}
function urlFor(publicKey,ref='',pose='',collection=''){
 const u=new URL(location.href);u.hash=publicKey+(ref?'~'+ref:'')+((pose||collection)?'!'+pose:'')+(collection?'!'+collection:'');u.search=''
 return u.href
}
function pinLook(){
 if(!freshPose()||buddyWanted&&!buddy?.ready)return
 endOrbit()
 const v=packView(),ref=buddyWanted||'',record={k:id,ref,v}
 if(looks.some(q=>q.k===id&&q.ref===ref&&q.v===v)){revealLooks();return}
 looks=looks.filter(a=>a?.v!==v||a?.k!==id||a?.ref!==ref)
 looks.unshift(record)
 const saved=localSave('looks',looks);renderLooks()
 rememberNotice(saved);$('lookList').scrollLeft=0
}
function openLook(item){
 const key=item.k
 if(!validKey(key)||!unpackView(item.v))return
 endOrbit();stepSet=[];if(dialog.open)dialog.close()
 if(buddyWanted)stopPair(true)
 buddyWanted=validKey(item.ref)&&item.ref!==key?item.ref:''
 queuedView={id:key,v:item.v}
 go(key,false)
 if(view&&desk?.ready&&desk.id===key){
  if(buddyWanted&&!buddy)openPair(buddyWanted)
  applyLook(item.v);queuedView=null
 }
 noteRoute();window.scrollTo({top:0,behavior:'instant'})
}
function renderLooks(){
 const area=$('lookList')
 const state=JSON.stringify([shownLooks,looks])
 if(lastLooks===state)return
 lastLooks=state;bookmarkState='';area.replaceChildren()
 looks=looks.filter(a=>a&&validKey(a.k)&&unpackView(a.v)&&(!a.ref||validKey(a.ref)))
 $('looks').hidden=!looks.length
 for(const item of looks.slice(0,shownLooks)){
   const c=rowData(item.k),cfg=unpackView(item.v),wrap=link('div','','lookItem'),headline=(item.ref?item.ref+' / ':'')+item.k
   const b=makeAction('恢复方案 '+headline,'','restoreLook',()=>openLook(item))
   const color=link('span','','dotSample')
   color.style.background=cfg.mono?'#edf1f8':cfg.color?colorStyle(cfg.color):'#fff'
   const content=link('span','','lookWord'),title=link('b',headline)
   content.append(title,link('span',summaryLook(cfg,false)),link('small','视角 '+Math.round(cfg.az)+'° / '+Math.round(cfg.el)+'°'))
   b.replaceChildren(color,content)
   const remove=makeAction('移除方案 '+headline,'X','removeLook',()=>{
    const pos=looks.indexOf(item)
    looks=looks.filter(x=>x!==item);localSave('looks',looks);renderLooks()
    const bar=$('notice');clearTimeout(toastTimer);bar.textContent='已移除方案'
    const undo=makeAction('撤销','','revertLook',()=>{if(!looks.includes(item))looks.splice(pos,0,item);localSave('looks',looks);renderLooks();notice('已恢复')})
    bar.append(undo);toastTimer=setTimeout(()=>bar.replaceChildren(),4700)
   })
   wrap.append(b,remove);area.append(wrap)
 }
 if(looks.length>shownLooks){
  area.append(makeAction('继续查看 '+(looks.length-shownLooks)+' 版','','moreLooks',()=>{
   const x=area.scrollLeft;shownLooks+=20;renderLooks();area.scrollLeft=x
  }))
 }
 bookmark()
}
listen('saveLook',pinLook)
async function clipboardLink(input,b){
 input.select();let ok=false
 try{await navigator.clipboard.writeText(input.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}
 b.textContent=ok?'已复制':'请长按复制'
}
function paintPresentation(qr){
 if(!freshPose()||!picture.naturalWidth||buddyWanted&&!buddy?.ready)return
 const pair=!!buddy?.ready,wide=1600,high=1000
 const board=document.createElement('canvas')
 board.width=wide;board.height=high
 const g=board.getContext('2d',{alpha:false});if(!g)return
 const write=(s,x,y,size=18,bold=480,ink='#141f33',max=1460)=>{
  g.font=bold+' '+size+'px -apple-system,"PingFang SC","Microsoft YaHei",Arial,sans-serif';g.fillStyle=ink;g.fillText(s,x,y,max)
 }
 const box=(x,y,w,h,fill)=>{g.fillStyle=fill;g.fillRect(x,y,w,h)}
 const hair=(x,y,w,h)=>box(x,y,w,h,'#e1e7ef')
 box(0,0,wide,high,'white')
 write('TORRAS    /    小布丁',56,61,23,720)
 write(pair?'双款对比':'三合一充电器   /   外观设计',1294,61,20,550,'#52617a',236)
 hair(56,88,1488,2)
 write(pair?rowData(buddyWanted).t+'   ×   '+selected().t:selected().t,56,161,47,720)
 const src=selected(),ref=pair?rowData(buddyWanted):src
 const cap1=pair?ref.id+'  ·  '+ref.t:'设计草图    /    '+src.id,cap2=pair?src.id+'  ·  '+src.t:'三维方案    /    '+src.id
 const layerW=735,layerH=490,y0=248
 const visual=(canvas,x,y,w,h)=>{
   let ratio=Math.min(w/canvas.width,h/canvas.height)
   g.drawImage(canvas,x+(w-canvas.width*ratio)/2,y+(h-canvas.height*ratio)/2,canvas.width*ratio,canvas.height*ratio)
 }
 for(const x of [56,809])box(x,y0,layerW,layerH,(pair||x===809)?'#eef3fb':'#ffffff')
 if(!pair){
   const ratio=Math.min((layerW-34)/picture.naturalWidth,(layerH-65)/picture.naturalHeight)
   g.drawImage(picture,56+(layerW-ratio*picture.naturalWidth)/2,y0+(layerH-ratio*picture.naturalHeight)/2,picture.naturalWidth*ratio,picture.naturalHeight*ratio)
 }
 const z=focused||view.zoom>1.38?view.zoom:Math.min(view.zoom,1.09),a={...view,zoom:z,fit:null},o={...view,zoom:z,fit:null},dim={w:layerW,h:layerH}
 try{
  desk.paint(a);fit(desk,a,layerW,layerH)
  if(pair){
   buddy.paint(o);fit(buddy,o,layerW,layerH);a.mm=o.mm=Math.max(a.mm,o.mm)
   buddy.draw(o,1,dim);visual(buddy.canvas,56,y0,layerW,layerH)
  }
  desk.draw(a,1,dim);visual(desk.canvas,809,y0,layerW,layerH)
 }finally{schedule()}
 write(cap1,56,230,21,650,'#374764',700);write(cap2,809,230,21,650,'#374764',700)
 function lines(text,x,y,width){
   g.font='490 23px -apple-system,"PingFang SC","Microsoft YaHei",Arial,sans-serif'
   let line=''
   if(g.measureText(text).width<width*1.08){write(text,x,y,23,490,'#344159',width);return}
   let measure=Math.min(width,g.measureText(text).width/2+26)
   for(const ch of text){if(g.measureText(line+ch).width>measure&&!/^[。，、；？！：」）%°·]$/.test(ch)){write(line,x,y,23,490,'#344159',width);line='';y+=36;measure=width}line+=ch}
   if(line)write(line,x,y,23,490,'#344159',width)
 }
 const drawingText=(c)=>pair&&(view.color||view.mono||view.lens==='bare')?'原稿构思  /  '+c.idea:c.idea
 lines(drawingText(ref),56,787,705)
 lines(pair?drawingText(src):summaryLook(view,!!$('powerRange')),809,787,qr?510:705)
 if(qr){
  hair(56,883,1241,2)
  write(pair?summaryLook(view,!!$('powerRange')):'充电头   /   5000 mAh 充电宝   /   自带线',56,946,21,540,'#52617a',606)
  write('外观概念探索，结构与读数仅作展示。',673,946,18,480,'#65718a',335)
  write('扫码看这版设计',1106,947,19,610,'#17233c',145)
  g.strokeStyle='#17233c';g.lineWidth=2.2;g.beginPath();g.moveTo(1257,939);g.lineTo(1288,939);g.lineTo(1278,930);g.moveTo(1288,939);g.lineTo(1278,948);g.stroke()
  const unit=Math.max(1,Math.floor(216/qr.span)),size=unit*qr.span
  qr.paint(g,Math.round(1436-size/2),Math.round(864-size/2),unit)
 }else{
  hair(56,891,1488,2);write(pair?summaryLook(view,!!$('powerRange')):'充电头   /   5000 mAh 充电宝   /   自带线',56,947,20,540,'#52617a',1082)
  write('外观概念探索，结构与读数仅作展示。',1217,947,19,480,'#52617a',325)
 }
 return board
}
function sharing(collection=false){
 if(!id||!collection&&!freshPose()){notice('请等模型载入后再分享');return}
 if(buddyWanted&&!buddy?.ready&&!collection){notice('对比款还在载入');return}
 const keys=collection?[...hearts].filter(validKey):[id]
 if(!keys.length)return
 endOrbit()
 const address=collection?urlFor(keys[0],'','',encodeList()):urlFor(id,buddyWanted,packView())
 const title=collection?'小布丁 · '+keys.length+' 款收藏':'小布丁 · '+selected().t+' '+id+(buddyWanted?' / '+buddyWanted:'')
 const box=showModal(collection?'分享收藏':'分享这版设计','share')
 const local=['localhost','127.0.0.1'].includes(location.hostname)
 const qr=local?null:codeFor(address)
 let board
 if(!collection)try{board=paintPresentation(qr)}catch{board=null}
 if(board){board.className='snapshot';board.setAttribute('aria-label','当前设计方案预览');box.append(board);replaceWithDownloadable(board)}
 if(collection){
  const pics=link('div','','collectionPreview')
  keys.slice(0,6).forEach(k=>pics.append(pickPicture(rowData(k))));box.append(pics)
 }
 box.append(link('h3',collection?keys.length+' 款设计，点开就能翻看':summaryLook(view,!!$('powerRange'))))
 box.append(link('p',collection?'对方能看到这份清单，原有收藏不会被改动。':'通过链接可还原当前视角、配色、材质和操作状态。'))
 const row=link('div','','shareBox'),input=link('input',''),copy=makeAction('复制链接','','',()=>clipboardLink(input,copy))
 input.value=address;input.readOnly=true;input.setAttribute('aria-label','款式链接');input.onclick=()=>input.select()
 row.append(input,copy);box.append(row)
 const lower=link('div','','lowerShare')
 if(board){
  const download=makeAction('保存方案图','Download','outputImage',()=>{
    board.toBlob(blob=>{
      if(!blob||blob.size>10000000){download.textContent='请重新生成图片';return}
      const a=document.createElement('a');a.download='小布丁_'+keys[0]+(buddyWanted?'_'+buddyWanted:'')+'.jpg';a.href=URL.createObjectURL(blob)
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    },'image/jpeg',.94)
  });download.append('保存方案图');lower.append(download)
 }
 if(qr)lower.append(toggleQR(qr,box,board||within('#content .collectionPreview')))
 if(navigator.share&&!local){
  const b=makeAction('系统分享','Share2','systemShare',async()=>{try{await navigator.share({title,url:address})}catch(e){if(e.name!=='AbortError')b.textContent='请复制链接'}})
  b.append('系统分享');lower.append(b)
 }
 if(local)lower.append(link('small','本机预览，链接仅本机可用'))
 if(lower.children.length)box.append(lower)
}
listen('share',()=>{if(freshPose())sharing();else shareStatic()});listen('shareList',()=>sharing(true))

let shownLooks=20,bookmarkState='',lastLooks='',lastCaption='',bookOrigin=''
function colorCaption(){
 if(!view||!buddy?.ready||!buddyWanted||!id||$('difference').hidden)return
 const changed=!!(view.color||view.mono||view.lens==='bare')
 const key=buddyWanted+'~'+id+'!'+changed
 if(key===lastCaption)return
 lastCaption=key
 const prefix=changed?'原稿构思 · ':''
 txt('aText',prefix+rowData(buddyWanted).idea);txt('bText',prefix+selected().idea)
}
function pairPower(){
 if(!freshPose())return
 const live=!!(byFeature[id]||byFeature[buddyWanted])
 if(!byFeature[id]&&buddy?.ready&&byFeature[buddyWanted]&&!view.powerChosen&&!queuedView)view.power=clamp(buddy.s.read??86,1,99)
 if(live!==!!$('powerRange'))setup()
 controls()
}
function correctHeading(on=!!(buddy?.ready&&buddyWanted)){
 if(!id)return
 const a=on&&rowData(buddyWanted),b=selected()
 $('app').dataset.duet=!!a
 if(a){
   txt('name',innerWidth<980?'两款对比':a.t+' × '+b.t)
   txt('idea',innerWidth<740?'拖动任一款同步旋转。点「换边」调整先后。':'拖动任一款同步旋转。左侧作参照，可从图册或选款栏替换右侧。')
   txt('code',a.id+' / '+b.id);txt('round','同尺度')
   document.title=a.t+' × '+b.t+' | 小布丁三维设计册'
 }else{
   txt('name',b.t);txt('idea',b.idea);txt('round','第'+roman[b.round]+'轮');txt('code',id)
   document.title=b.t+' · '+id+' | 小布丁三维设计册'
 }
 $('title').dataset.long=$('name').textContent.length>6
}
let mobileShape=[innerWidth<740,innerWidth<980,innerWidth<=415].join()
window.addEventListener('resize',()=>{
 let state=[innerWidth<740,innerWidth<980,innerWidth<=415].join()
 if(state!==mobileShape){mobileShape=state;if(id){correctHeading();if(freshPose())paintColors()}}
})
function bookmark(){
 if(!freshPose())return
 const v=packView(),key=id+'/'+buddyWanted+':'+v+'|'+looks.length
 if(key===bookmarkState)return
 bookmarkState=key
 const current=looks.some(r=>r.k===id&&r.ref===(buddyWanted||'')&&r.v===v)
 pressed('saveLook',current)
 const b=$('saveLook'),label=current?'已记住，查看我的方案':'记住这版'
 b.title=label;b.setAttribute('aria-label',label);b.querySelector('span').textContent=current?'已记住':'记住这版'
}
function revealLooks(){
 if(!looks.length)return
 if(draw.open)draw.close()
 if(dialog.open)dialog.close()
 clearTimeout(toastTimer);$('notice').replaceChildren()
 renderLooks()
 requestAnimationFrame(()=>{
   $('looks').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
   $('lookList').querySelector('.restoreLook')?.focus({preventScroll:true})
 })
}
function rememberNotice(saved){
 const bar=$('notice')
 clearTimeout(toastTimer)
 bar.textContent=saved?'已在这台设备保存':'仅在本次浏览保存'
 bar.append(makeAction('查看方案','','revertLook',revealLooks))
 toastTimer=setTimeout(()=>bar.replaceChildren(),4400)
}
function updateLibraryTools(){
 const box=$('savedTools');if(!box)return
 box.replaceChildren()
 if(savedOnly&&!choosing){
   if(looks.length){
    const b=makeAction('查看已保存的方案','Bookmark','',revealLooks)
    b.append('我的方案 '+looks.length);box.append(b)
   }
   if(hearts.size){
    const b=makeAction('分享收藏','Link2','',()=>{draw.close();sharing(true)})
    b.append('分享收藏');box.append(b)
   }
 }
 box.hidden=!box.childElementCount
 $('pickHelp').hidden=choosing||!!choiceIDs.size
 if(!choiceIDs.size||choosing)return
 const items=[...choiceIDs].map(k=>k).join(' / ')
 $('selectedPair').title=items
}
function displayStatus(){
 if(view){
   $('swatches').classList.toggle('dimmed',!!(view.mono||view.lens==='bare'))
   const on=!!view.mono,k=on?'白模':view.lens==='bare'?'去盖':'配色'
   const label=within('.colors>span')
   if(label.textContent!==k)label.textContent=k
   if(!dragging&&!angleFrame&&!orbit){bookmark();colorCaption()}
 }
}
function galleryHint(favorites,rd,compare){
 bookOrigin=compare?'compare':favorites?'heart':rd?'round':'browse'
}
function galleryScrollRecord(){
 if(!draw.open||choosing||savedOnly||bookOrigin!=='browse')return
 rememberBoard()
}
$('gridScroll').addEventListener('scroll',galleryScrollRecord,{passive:true})
function titleLinkChange(){
 const q=stepSet.length&&stepSet.includes(id)?stepSet:[]
 const show=q.length>1&&q.length<cards.length
 const flip=$('flip')
 const ref=show?'筛选内':id
 const number=show?q.indexOf(id)+1:selected()?.no
 const limits=show?q.length:cards.length
 const title=show?'当前列表第 '+String(number)+' 款，共 '+limits+' 款':'全部设计第 '+String(number)+' 款，共 '+limits+' 款'
 flip.title=title;flip.dataset.queue=show?'yes':'no'
 txt('number',String(number));txt('limit',limits);updateQueue()
}


// The colour code denotes the base colour. The model supplies gloss, optical depth and illumination.
const shadeHex=/^#?([0-9a-f]{6})$/i
let toneFlip=null,lastPalette='',lastShadeId='',changingHue=false
function inHex(rgb){return rgb.map(n=>clamp(Math.round(n),0,255).toString(16).padStart(2,'0')).join('')}
function toHSL(code){
 const v=[0,2,4].map(i=>parseInt(code.slice(i,i+2),16)/255)
 const [r,g,b]=v,l=Math.min(...v),u=Math.max(...v),c=u-l,L=(u+l)/2
 const h=!c?0:u===r?((g-b)/c+6)%6:u===g?(b-r)/c+2:(r-g)/c+4
 return [Math.round(h*60)%360,c?Math.round(c*100/(1-Math.abs(2*L-1))):0,Math.round(L*100)]
}
function fromHSL(hue,sat,lit){
 const h=(hue%360+360)%360/60,s=clamp(sat,0,100)/100,t=clamp(lit,0,100)/100
 const a=(1-Math.abs(t*2-1))*s,b=a*(1-Math.abs(h%2-1)),m=t-a/2
 return inHex([[a,b,0],[b,a,0],[0,a,b],[0,b,a],[b,0,a],[a,0,b]][Math.floor(h)].map(n=>(n+m)*255))
}
function customColor(code,accent){
 const match=shadeHex.exec(code);if(!match)return null
 const lo=match[1].toLowerCase(),[h,s,t]=toHSL(lo)
 const hi=fromHSL(h+(h<45?10:7),Math.max(0,s-3),t+Math.max(6,(100-t)*.48))
 const lead=accent?fromHSL(h+166,96,59):lo
 return {key:'custom-'+lo+'-'+Number(!!accent),title:'#'+lo.toUpperCase()+(accent?' 撞色线头':''),lo,hi,lead,alt:accent?lead:hi,custom:true,accent:!!accent}
}
function shadeState(){
 return ['H','S','L'].map(k=>Number($('shade'+k).value))
}
function syncEditor(force=false){
 if(!freshPose()||$('paintPanel').hidden)return
 const spec=view.color||palette()[0],code=spec.lo
 if(!shadeHex.test(code))return
 if(id!==lastShadeId||force){toneFlip=null;lastShadeId=id}
 if(!changingHue){
  const [h,s,l]=toHSL(code)
  $('shadeH').value=h;$('shadeS').value=s;$('shadeL').value=l
 }
 const [h,s,l]=shadeState()
 txt('shadeHN',h+'°');txt('shadeSN',s+'%');txt('shadeLN',l+'%')
 const text=$('shadeText')
 if(document.activeElement!==text||force)text.value='#'+code.toUpperCase()
 text.removeAttribute('aria-invalid')
 $('chipLegend').style.background=colorStyle(spec)
 $('shadeS').style.setProperty('--track','linear-gradient(to right,#bbb,#'+fromHSL(h,100,54)+')')
 $('shadeL').style.setProperty('--track','linear-gradient(to right,#192138,#'+fromHSL(h,s,52)+',#fff)')
 const [a1,a2]=toHSL((spec.lead||desk.s.lead||code).toLowerCase())
 const accent=spec.custom?spec.accent:Math.min(Math.abs(a1-h),360-Math.abs(a1-h))>38&&a2>20
 pressed('cableHue',accent);txt('cableHue',accent?'撞色线头':'同色线头')
 const b=$('checkBase')
 b.disabled=!view.color&&!toneFlip
 b.textContent=toneFlip?'看调色':'看原色';pressed('checkBase',!!toneFlip)
 if(lastPalette!==id){
   const p=$('moreSwatches')
   p.replaceChildren(...palette().map(c=>{
     const b=makeAction(c.title,'','tonePreset',()=>{toneFlip=null;applyTone(c.key==='original'?null:c)})
     b.dataset.tint=c.key
     const chip=link('i','');chip.style.background=colorStyle(c)
     b.prepend(chip);return b
   }))
   lastPalette=id
 }
 qa('#moreSwatches button').forEach(b=>b.setAttribute('aria-pressed',spec.key===b.dataset.tint))
}
function applyTone(color,fromKnobs=false){
 if(!freshPose())return
 endOrbit();view.mono=false;if(view.lens==='bare')view.lens=null
 view.color=color
 changingHue=fromKnobs
 try{paintColors();controls();syncEditor();activeDraw()}finally{changingHue=false}
}
function setTintPanel(on){
 $('paintPanel').hidden=!on
 $('colorsBtn').setAttribute('aria-expanded',on)
 if(!on){toneFlip=null;return}
 $('adjust').setAttribute('aria-expanded',false);$('settings').hidden=true
 syncEditor(true)
 requestAnimationFrame(()=>alignPanel($('paintPanel')))
}
listen('colorsBtn',()=>setTintPanel($('paintPanel').hidden))
listen('closePaint',()=>setTintPanel(false))
listen('cableHue',()=>{
 if(!freshPose())return
 toneFlip=null
 const color=view.color||palette()[0]
 applyTone(customColor(color.lo,$('cableHue').getAttribute('aria-pressed')!=='true'))
})
listen('checkBase',()=>{
 if(!freshPose())return
 const to=toneFlip
 toneFlip=to?null:view.color
 applyTone(to)
})
for(const key of ['shadeH','shadeS','shadeL']){
 $(key).oninput=()=>{
  toneFlip=null
  applyTone(customColor(fromHSL(...shadeState()),$('cableHue').getAttribute('aria-pressed')==='true'),true)
 }
}
const colorField=$('shadeText')
colorField.onfocus=()=>colorField.select()
colorField.oninput=()=>{
 const text=colorField.value.trim()
 if(!shadeHex.test(text)){colorField.setAttribute('aria-invalid','true');return}
 toneFlip=null;applyTone(customColor(text,$('cableHue').getAttribute('aria-pressed')==='true'))
}
colorField.onblur=()=>{
 if(!freshPose())return
 if(!shadeHex.test(colorField.value.trim()))notice('已保留上一种颜色，请输入六位色号')
 colorField.value='#'+(view.color||palette()[0]).lo.toUpperCase()
 colorField.removeAttribute('aria-invalid')
}
colorField.onkeydown=e=>{if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();colorField.blur()}}


let rendererLoad=null,noGL=false
async function createViewer(target,signal){
 if(!window.Pudding||!window.THREE)throw Error('3D resources unavailable')
 if(!noGL){
  try{return new Pudding.Desk(target)}
  catch(e){
   if(!/WebGL|context|accelerat/i.test(e.message))throw e
   noGL=true
  }
 }
 if(!window.PuddingCanvas){
  if(!rendererLoad){
   rendererLoad=new Promise((ok,no)=>{
    const s=document.createElement('script')
    s.src='soft.js?v=dd-look2';s.async=true
    s.onload=()=>ok();s.onerror=()=>{rendererLoad=null;no(Error('Browser renderer unavailable'))}
    document.head.append(s)
   })
  }
  await rendererLoad
 }
 if(signal.aborted)throw new DOMException('Cancelled','AbortError')
 return new Pudding.Desk(target,true)
}
function updateBrowserState(s){
 const staticState=['fail','lost','error','none'].includes(s),loading=s==='loading'
 $('viewbar').hidden=staticState
 $('compare').disabled=staticState||!id
 $('compare').title=staticState?'模型准备好后可对比':buddyWanted?'结束对比':'两款对比'
 $('studio').classList.toggle('passive',staticState)
 $('app').classList.toggle('noModels',staticState)
 $('share').disabled=!id
 $('stageNote').textContent=desk?.renderer?.soft?'简洁模式 · 可拖动':'拖动旋转'
 if(!buddyWanted)txt('modelCap',staticState?'模型预览':'3D 模型')
 if(staticState){$('inspectHint').hidden=true;$('difference').hidden=true}
 if(!loading&&s==='ready'&&buddyWanted&&buddy?.ready)correctHeading(true)
}
function shareStatic(){
 if(!id)return
 const box=showModal('分享这款设计','share')
 box.append(pickPicture(selected(),'stillShare'),link('h3',id+'   '+selected().t),link('p','对方可以打开设计草图和对应的三维款式。'))
 const row=link('div','','shareBox'),input=link('input','')
 const copy=makeAction('复制链接','','',()=>clipboardLink(input,copy))
 input.value=urlFor(id);input.readOnly=true;input.setAttribute('aria-label','款式链接');input.onclick=()=>input.select()
 row.append(input,copy);box.append(row)
}
function alignPanel(panel){
 if(panel.hidden||document.hidden)return
 const top=$('spread').getBoundingClientRect().top,bottom=panel.getBoundingClientRect().bottom
 if(top>=0&&bottom<innerHeight-5)return
 const dy=bottom-top<innerHeight-10?top-Math.min(20,(innerHeight-(bottom-top))/2):bottom-innerHeight+10
 if(Math.abs(dy)>1)window.scrollBy({top:dy,behavior:'instant'})
}

// A QR code is generated on the visitor's device. It encodes the same link shown in the dialog.
function codeFor(address){
 try{
  const value=new URL(address)
  if(!['https:','http:'].includes(value.protocol)||value.origin!==location.origin||value.search||value.username||value.password||address.length>420)return
  const qr=qrcode(0,'M');qr.addData(address,'Byte');qr.make()
  const n=qr.getModuleCount(),span=n+8
  return {span,paint(ctx,x,y,unit){
   ctx.fillStyle='#fff';ctx.fillRect(x,y,span*unit,span*unit)
   ctx.fillStyle='#14223b'
   for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.isDark(r,c))ctx.fillRect(x+(c+4)*unit,y+(r+4)*unit,unit,unit)
  }}
 }catch{return undefined}
}
function makeQR(qr){
 const board=document.createElement('canvas'),unit=7
 board.className='shareQR'
 board.width=board.height=qr.span*unit
 qr.paint(board.getContext('2d'),0,0,unit)
 const img=link('img','','qrDisplay')
 img.src=board.toDataURL('image/png');img.alt='扫描二维码，打开相同的三维设计'
 img.width=img.height=board.width
 return img
}
function toggleQR(qr,area,visual){
 const chip=makeAction('查看二维码','QrCode','showQR')
 chip.append('二维码')
 let img
 chip.onclick=()=>{
   if(!img){img=makeQR(qr);img.hidden=true;area.prepend(img)}
   const on=img.hidden
   img.hidden=!on
   if(visual)visual.hidden=on;qa('#content .snapshot').forEach(el=>el.hidden=on)
   chip.setAttribute('aria-pressed',String(on))
   chip.setAttribute('aria-label',on?'返回预览':'查看二维码')
   chip.title=chip.getAttribute('aria-label')
   chip.innerHTML=glyph(on?'Image':'QrCode')+(on?'看预览':'二维码')
   area.scrollTop=0
 }
 return chip
}
function replaceWithDownloadable(board){
 if(!board||!matchMedia('(pointer:coarse)').matches)return
 board.toBlob(blob=>{
  if(!board.isConnected||!blob||blob.size>10000000)return
  const img=new Image(),path=URL.createObjectURL(blob)
  img.src=path;img.className='snapshot';img.alt='长按保存当前方案图'
  const release=()=>URL.revokeObjectURL(path)
  if(!dialog.open){release();return}
  dialog.addEventListener('close',release,{once:true})
  img.onload=()=>{if(!board.isConnected)return;board.classList.add('downloadablePreview');board.after(img);img.hidden=board.hidden
  }
 },'image/jpeg',.94)
}

// Make the gallery searchable by what a visitor can actually try on the model.
let receivedOnly=false
function receiveAll(){
 openLibrary(false,0,false)
 bookOrigin='received';receivedOnly=true;page=1;savedOnly=false
 $('query').value='';$('category').value='0';$('topic').value=''
 display()
}
const byFeature={"R1-03":"数字","R1-06":"灯点","R1-07":"灯点","R1-10":"数字","A10-2":"灯点","A13-1":"灯点","A13-2":"数字","A13-3":"灯点","A21-3":"灯点","B11-1":"数字","B11-2":"灯点","B11-3":"灯点","B11-4":"灯点","B16-4":"灯点","B18-4":"数字","C23-1":"数字","C23-3":"数字","C26-2":"数字","C29-1":"数字","C29-2":"数字","C29-3":"数字","D14-1":"数字","D14-2":"数字","D14-3":"数字","D14-4":"数字","D24-4":"数字","F14-2":"灯点","F16-4":"灯点","F18-1":"灯点","F18-4":"灯点","F19-1":"数字","F19-3":"数字","F19-4":"数字","F20-1":"数字","F20-2":"数字","F20-3":"数字","F21-1":"数字","F21-2":"数字","F22-1":"灯点","F22-4":"灯点","G22-2":"灯点","G22-3":"灯点","G23-2":"灯点","G23-3":"灯点","G23-4":"灯点","G24-1":"灯点","G24-3":"灯点","G24-4":"灯点","G30-1":"灯点","G31-2":"灯点","H19-1":"数字","H19-2":"数字","H19-3":"数字","H20-1":"灯点","H20-3":"灯点","H20-4":"灯点","H21-1":"数字","H21-2":"灯点","H21-3":"数字","H21-4":"数字"}
const terms=[['精选','精选款'],['造型','大形'],['分色','色块'],['色彩材质','CMF'],['充电设计','充电形式'],['可调电量','读数'],['数字读数','数字'],['指示灯','灯点']]
function fillFeatures(){
 for(const c of cards){
  const tag=byFeature[c.id]
  c.pt=c.pt.filter(k=>k!=='数字显示')
  if(picks.includes(c.id))c.pt.push('精选款')
  if(tag)c.pt.push('读数',tag)
  if(!tag&&c.pt.length===0)c.pt.push('色块')
  const synonyms=terms.filter(q=>c.pt.includes(q[1])).map(q=>q[0])
  if(tag)synonyms.push('电量','电量显示',tag==='数字'?'百分比 数字显示':'灯光 点亮')
  c.tokens+=' '+synonyms.join(' ')+' '+c.pt.join(' ')+' '+c.id.toLowerCase().replaceAll('-','')
 }
 for(const [title,value] of terms)$('topic').add(new Option(title,value))
}
function drawJump(total){
 const list=$('jumpPage')
 if(list.options.length!==total){
  list.replaceChildren(...Array.from({length:total},(_,i)=>new Option((i+1)+' / '+total,String(i+1))))
 }
 list.disabled=total===1;list.value=String(page)
 const clear=$('clearFilter')
 if(receivedOnly)txt('libraryTitle','收到的设计')
 clear.hidden=!(receivedOnly||$('query').value||$('category').value!=='0'||$('topic').value)
}
$('jumpPage').onchange=()=>{page=Number($('jumpPage').value)||1;display()}
listen('clearFilter',()=>{
 receivedOnly=false
 $('query').value='';$('category').value='0';$('topic').value=''
 page=1;display()
})
function cleanSearch(word){
 return word.toLowerCase().replace(/[‐‑‒–—－]/g,'-').replace(/[０-９Ａ-Ｚａ-ｚ]/g,s=>String.fromCharCode(s.charCodeAt(0)-0xFEE0)).replace(/([a-h])(\d)-([1-4])\b/ig,'$10$2-$3').trim().split(/\s+/).filter(Boolean)
}
function matchCards(){
 const tokens=cleanSearch($('query').value)
 const rd=Number($('category').value),topic=$('topic').value
 return cards.filter(c=>(!receivedOnly||incoming.includes(c.id))&&(!choosing||c.id!==id&&c.model)&&(!rd||rd===c.round)&&(!topic||c.pt.includes(topic))&&(!savedOnly||hearts.has(c.id))&&tokens.every(q=>c.tokens.includes(q)))
}
function updateQueue(){
 const can=stepSet.length>1&&stepSet.length<cards.length&&stepSet.includes(id)
 $('leaveQueue').hidden=!can
 if(can){
  $('leaveQueue').title='在已选的 '+stepSet.length+' 款中翻看，点这里回到全部设计'
  $('leaveQueue').setAttribute('aria-label','退出当前列表，按全册顺序翻看')
 }
}
listen('leaveQueue',()=>{stepSet=[];switchRoute('select',false);titleLinkChange();notice('已回到全册顺序')})


let running=0
function go(k,record=true){
 endOrbit();cameraSheet(false);if(record)queuedView=null
 if(!window.files?.has(k))return
 if(draw.open)draw.close()
 if(dialog.open)dialog.close()
 if(record&&k===buddyWanted)stopPair()
 if(id===k){if(record)noteRoute();titleLinkChange();refreshRail();return}
 pause();controller?.abort();clearTimeout(goTimer);points.clear();clearTimeout(relax);dragging=false
 if(desk){desk.version++;desk.clear()}
 const c=window.files.get(k)
 id=k;if(record)noteRoute();modelAt=0;view=null;focused=false;$('inspectHint').hidden=true;lastMeasure=null;delete shelf.dataset.id;points.clear()
 status('loading','正在载入 '+id)
 txt('name',c.t);txt('idea',c.idea);txt('round','第'+roman[c.round]+'轮');txt('group',c.group);txt('code',id);txt('number',c.no)
 $('title').dataset.long=c.t.length>6
 txt('paperTag','TORRAS   /   '+id);picture.classList.toggle('softpaper',/^H/.test(k));picture.alt=c.t+'设计草图';picture.src=artURL(k);$('tiny').src=artURL(k)
 document.title=c.t+' · '+id+' | 小布丁三维设计册'
 markFavorite();film();rememberMove(k);refreshRail();titleLinkChange();if(!c.model){status('none','这款的 3D 正在制作中，先看看设计草图。');zoomRoom(false);return}
 goTimer=setTimeout(startModel,running++?40:0)
}
function move(delta){
 if(!cards.length)return
 if(browseQueue(delta))return
 const i=cards.findIndex(c=>c.id===id)
 go(cards[(i+cards.length+delta)%cards.length].id)
}
listen('prev',()=>move(-1));listen('next',()=>move(1))
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||/INPUT|SELECT/.test(e.target.tagName)||dialog.open||draw.open)return
 if(e.key==='Escape'&&document.body.classList.contains('big'))zoomRoom(false)
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
})
function linkOpen(){const [key,pick]=readLink();if(id)window.scrollTo({top:0,behavior:'instant'})
 if(key&&window.files?.has(key)){
  if(buddyWanted&&buddyWanted!==pick)stopPair(true)
  buddyWanted=window.files.get(pick)?.model&&pick!==key?pick:''
  go(key,false);if(queuedView?.id===key&&view&&desk?.ready&&desk.id===key){applyLook(queuedView.v);queuedView=null}
  if(buddyWanted&&desk?.ready&&!buddy)openPair(buddyWanted)
 }else {if(buddyWanted)stopPair(true);buddyWanted='';go('H19-2');if(key)notice('未找到这个图号，已回到首页')}
}
window.addEventListener('hashchange',linkOpen)
async function boot(){
 try{
   const data=await (await fetch('catalog.json?v=dd-look2')).json()
   cards=data.items;swatches=data.pal.map(([key,title,lo,hi,lead,alt])=>({key,title,lo,hi,lead,alt}))
   window.files=new Map(cards.map(c=>[c.id,c]))
   for(const c of cards)c.tokens=[c.no,c.id,c.t,c.group,c.idea,...c.pt.filter(t=>t!=='数字显示')].join(' ').toLowerCase()
   fillFeatures()
   hearts=new Set([...hearts].filter(k=>window.files.has(k)))
   $('app').setAttribute('aria-busy','false');txt('count',cards.length);txt('limit',cards.length)
   linkOpen()
 }catch(e){status('error','设计册加载中断，请检查网络后重新打开。',true);console.warn('Catalogue',e.message)}
}

boot()
})()
