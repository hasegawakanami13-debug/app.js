// 1. 地図の初期設定（ひろめ市場中心）
const hiromePos = [33.5606, 133.5361];
const map = L.map('map').setView(hiromePos, 16);

// 地図のデザイン（夜用：CartoDB Dark Matter）
L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap'
}).addTo(map);

// 2. 飲み屋スポットの登録
const spots = [
    { name: "ひろめ市場", pos: [33.5606, 133.5361] },
    { name: "はりまや橋", pos: [33.5594, 133.5428] },
    { name: "55番街（ディープな夜）", pos: [33.5612, 133.5385] },
    { name: "高知城（夜のお散歩）", pos: [33.5607, 133.5314] }
];

// マーカーを設置
spots.forEach(s => {
    L.marker(s.pos).addTo(map).bindPopup(`<b>${s.name}</b>`);
});

let routeLine;

// 3. ルート生成関数
function generateRoute() {
    // 古いルートを消す
    if (routeLine) map.removeLayer(routeLine);

    const drunkVal = document.getElementById('drunkLevel').value;
    const drunkFactor = drunkVal / 4000; // ズレ具合の調整
    
    const start = spots[0].pos; // ひろめ市場から
    const end = spots[2].pos;   // 55番街へ（例）

    let points = [];
    const segments = 80; // 点の数が多いほどぐにゃぐにゃになる

    for (let i = 0; i <= segments; i++) {
        // 基本の直線上の位置を計算
        let lat = start[0] + (end[0] - start[0]) * (i / segments);
        let lng = start[1] + (end[1] - start[1]) * (i / segments);

        // 酔い度に応じたノイズ（千鳥足）
        if (i > 0 && i < segments) {
            lat += (Math.random() - 0.5) * drunkFactor;
            lng += (Math.random() - 0.5) * drunkFactor;
        }
        points.push([lat, lng]);
    }

    // 4. 地図に線を描く（酔っているほど不透明度を下げる）
    routeLine = L.polyline(points, {
        color: '#ffb703',
        weight: 5,
        opacity: 0.8 - (drunkVal / 200),
        dashArray: drunkVal > 50 ? '5, 15' : '1' // 酔うと足元がおぼつかない点線に
    }).addTo(map);

    // 5. 状況報告
    updateStatus(drunkVal);
}

function updateStatus(val) {
    const info = document.getElementById('info');
    if (val < 20) {
        info.innerText = "まだシラフじゃ。次の店へ行こう！";
    } else if (val < 60) {
        info.innerText = "ええ感じになってきた。返杯が怖いぜよ。";
    } else {
        info.innerText = "まっすぐ歩けん…ここ、どこね？（到着不能）";
    }
}
