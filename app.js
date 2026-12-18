// 화면 동작 코드는 작업 3에서 여기에 작성합니다./
// 하단 메뉴 버튼 5개와 화면 5개를 가져오기
const menuButtons = document.querySelectorAll('.bottom-menu button');
const screens = document.querySelectorAll('.screen');

// 메뉴 순서(기록, 통계, 달력, 사진, 설정)에 맞는 화면 이름표
const screenIds = [
  'screen-record',
  'screen-stats',
  'screen-calendar',
  'screen-photo',
  'screen-settings'
];

// 버튼마다 "눌렀을 때 할 일" 지정하기
menuButtons.forEach(function (button, index) {
  button.addEventListener('click', function () {
    // 1. 모든 화면과 버튼의 active 표시 지우기
    screens.forEach(function (screen) {
      screen.classList.remove('active');
    });
    menuButtons.forEach(function (b) {
      b.classList.remove('active');
    });

    // 2. 누른 버튼과 그 버튼의 화면에만 active 붙이기
    document.getElementById(screenIds[index]).classList.add('active');
    button.classList.add('active');
     // 3. 통계 화면이면 최신 기록으로 새로 그리기
    if (screenIds[index] === 'screen-stats') {
      refreshStats();
    }
        // 4. 화면 맨 위로 이동
    window.scrollTo(0, 0);
  });
});
// ===== 기록 입력: 저장 버튼 누르면 입력값 읽기 =====
document.getElementById('save-button').addEventListener('click', function () {

  // 1) 입력 칸의 값 읽기
  var record = {
    id: Date.now(), // 기록마다 다른 번호 (나중에 수정/삭제할 때 사용)
    date: document.getElementById('input-date').value,
    part: document.getElementById('input-part').value,
    exercise: document.getElementById('input-exercise').value.trim(),
    order: document.getElementById('input-order').value,
    condition: document.getElementById('input-condition').value,
    sets: document.getElementById('input-sets').value,
    weight: document.getElementById('input-weight').value,
    reps: document.getElementById('input-reps').value,
    isTest: document.getElementById('input-is-test').checked
  };

  // 2) 필수 칸 확인 (컨디션과 운동 순서는 비워도 됨)
  if (record.date === '' || record.part === '' || record.exercise === '' ||
      record.sets === '' || record.weight === '' || record.reps === '') {
    alert('날짜, 운동 부위, 운동 종목, 세트 수, 중량, 반복 횟수는 꼭 입력해 주세요.');
    return;
  }

  // 3) 기존에 저장된 기록 목록 가져오기 (처음이면 빈 목록)
  var saved = localStorage.getItem('workoutRecords');
  var records = saved ? JSON.parse(saved) : [];

   // 4) 수정 중이면 기존 기록을 덮어쓰고, 아니면 새 기록을 추가한 뒤 저장
  var message;
  if (editingId !== null) {
    for (var i = 0; i < records.length; i++) {
      if (String(records[i].id) === String(editingId)) {
        record.id = records[i].id; // 번호는 원래 기록의 것을 유지
        records[i] = record;
        break;
      }
    }
    editingId = null;
    setEditMode(false);
    message = '수정되었습니다.';
  } else {
    records.push(record);
    message = '저장되었습니다. (지금까지 ' + records.length + '건)';
  }
  localStorage.setItem('workoutRecords', JSON.stringify(records));

  // 5) 저장 완료 안내 + 다음 입력을 위해 일부 칸 비우기 (날짜, 부위는 유지)
  renderRecords();
  alert(message);
  document.getElementById('input-exercise').value = '';
  document.getElementById('input-order').value = '';
  document.getElementById('input-sets').value = '';
  document.getElementById('input-weight').value = '';
  document.getElementById('input-reps').value = '';
  });// ===== 4단계: 기록 목록 보여 주기 =====
function renderRecords() {
  var listBox = document.getElementById('record-list');
  var records = JSON.parse(localStorage.getItem('workoutRecords')) || [];

  listBox.innerHTML = '';

  if (records.length === 0) {
    listBox.textContent = '저장된 기록이 없습니다.';
    return;
  }

  // 최신 날짜가 위로, 같은 날짜는 운동 순서대로
  records.sort(function (a, b) {
    if (a.date !== b.date) {
      return a.date < b.date ? 1 : -1;
    }
    return (Number(a.order) || 0) - (Number(b.order) || 0);
  });

  var lastDate = '';

  records.forEach(function (r) {
    if (r.date !== lastDate) {
      var dateBox = document.createElement('div');
      dateBox.className = 'record-date';
      dateBox.textContent = r.date;
      listBox.appendChild(dateBox);
      lastDate = r.date;
    }

    var item = document.createElement('div');
    item.className = 'record-item' + (r.isTest ? ' is-test' : '');

    var main = document.createElement('div');
    main.className = 'record-main';
    main.textContent =
      (r.order ? r.order + '. ' : '') + r.exercise + ' (' + r.part + ')' +
      (r.isTest ? ' [테스트]' : '');

    var sub = document.createElement('div');
    sub.className = 'record-sub';
    sub.textContent =
      r.weight + 'kg × ' + r.reps + '회 × ' + r.sets + '세트' +
      (r.condition ? ' · 컨디션 ' + r.condition : '');
        var editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'record-edit';
    editBtn.textContent = '✏️ 수정';
    editBtn.addEventListener('click', function () {
      startEdit(r.id);
    });
      var delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'record-delete';
    delBtn.textContent = '🗑 삭제';
    delBtn.addEventListener('click', function () {
      deleteRecord(r.id);
    });
    item.appendChild(main);
    item.appendChild(sub);
    item.appendChild(editBtn);
    item.appendChild(delBtn);
    listBox.appendChild(item);
  });
}

// 페이지를 열 때 목록 한 번 보여 주기
renderRecords();
// ===== 기록 삭제 =====
function deleteRecord(id) {
  var records = JSON.parse(localStorage.getItem('workoutRecords')) || [];

  var target = records.find(function (r) {
    return r.id === id;
  });
  if (!target) {
    return;
  }

  var ok = confirm(
    target.date + ' ' + target.exercise + ' 기록을 삭제할까요?\n삭제하면 되돌릴 수 없습니다.'
  );
  if (!ok) {
    return;
  }

  var remain = records.filter(function (r) {
    return r.id !== id;
  });
  localStorage.setItem('workoutRecords', JSON.stringify(remain));
  renderRecords();
}
  // ===== 기록 수정: 폼에 기존 기록 채우기 =====
var editingId = null;

function startEdit(id) {
  var records = JSON.parse(localStorage.getItem('workoutRecords')) || [];

  var target = records.find(function (r) {
    return r.id === id;
  });
  if (!target) {
    return;
  }

  editingId = id;

  document.getElementById('input-date').value = target.date;
  document.getElementById('input-part').value = target.part;
  document.getElementById('input-exercise').value = target.exercise;
  document.getElementById('input-order').value = target.order;
  document.getElementById('input-condition').value = target.condition;
  document.getElementById('input-sets').value = target.sets;
  document.getElementById('input-weight').value = target.weight;
  document.getElementById('input-reps').value = target.reps;
  document.getElementById('input-is-test').checked = target.isTest;
  setEditMode(true);
  window.scrollTo(0, 0);
}
// ===== 4단계: 수정 모드 표시 (저장 버튼 문구, 수정 취소 버튼) =====
function setEditMode(isEditing) {
  document.getElementById('save-button').textContent = isEditing ? '수정 저장' : '저장';
  document.getElementById('cancel-edit-button').style.display = isEditing ? '' : 'none';
}

document.getElementById('cancel-edit-button').addEventListener('click', function () {
  editingId = null;
  document.getElementById('input-exercise').value = '';
  document.getElementById('input-order').value = '';
  document.getElementById('input-sets').value = '';
  document.getElementById('input-weight').value = '';
  document.getElementById('input-reps').value = '';
  document.getElementById('input-is-test').checked = false;
  setEditMode(false);
});
// 불러오기 (기존 기록 뒤에 추가). 운동 기록과 체중 기록을 함께 읽고, 옛날 백업 파일도 읽음
document.getElementById('import-button').addEventListener('click', function () {
  var fileInput = document.getElementById('import-file');
  var file = fileInput.files[0];
  if (!file) {
    alert('먼저 파일을 선택하세요.');
    return;
  }
  var reader = new FileReader();
  reader.onload = function () {
    var data;
    try {
      data = JSON.parse(reader.result);
    } catch (e) {
      alert('파일을 읽을 수 없습니다. 올바른 JSON 파일이 아닙니다.');
      return;
    }

    // 옛날 백업(기록 목록만) / 새 백업(운동 기록 + 체중 기록) 모두 받기
    var importedRecords;
    var importedWeights = [];
    if (Array.isArray(data)) {
      importedRecords = data;
    } else if (data && Array.isArray(data.workoutRecords)) {
      importedRecords = data.workoutRecords;
      if (Array.isArray(data.bodyWeights)) {
        importedWeights = data.bodyWeights;
      }
    } else {
      alert('기록 형식이 맞지 않아 불러오지 않았습니다.');
      return;
    }

    if (importedRecords.length === 0 && importedWeights.length === 0) {
      alert('불러올 기록이 없습니다.');
      return;
    }

    var recordsOk = importedRecords.every(function (r) {
      return r && r.id && r.date && r.exercise;
    });
    var weightsOk = importedWeights.every(function (w) {
      return w && w.id && w.date && !isNaN(Number(w.weight));
    });
    if (!recordsOk || !weightsOk) {
      alert('기록 형식이 맞지 않아 불러오지 않았습니다.');
      return;
    }

    // 운동 기록: 같은 id는 건너뜀
    var current = JSON.parse(localStorage.getItem('workoutRecords') || '[]');
    var currentIds = current.map(function (r) { return r.id; });
    var recordsToAdd = importedRecords.filter(function (r) {
      return currentIds.indexOf(r.id) === -1;
    });

    // 체중 기록: 같은 id이거나 같은 날짜가 이미 있으면 건너뜀 (하루 한 건 유지)
    var currentW = JSON.parse(localStorage.getItem('bodyWeights') || '[]');
    var currentWIds = currentW.map(function (w) { return w.id; });
    var currentWDates = currentW.map(function (w) { return w.date; });
    var weightsToAdd = importedWeights.filter(function (w) {
      return currentWIds.indexOf(w.id) === -1 && currentWDates.indexOf(w.date) === -1;
    });

    if (recordsToAdd.length === 0 && weightsToAdd.length === 0) {
      alert('이미 모두 불러온 기록입니다. 추가된 기록이 없습니다.');
      return;
    }

    var message =
      '운동 기록: 현재 ' + current.length + '건 뒤에 ' + recordsToAdd.length + '건을 추가합니다.\n' +
      '체중 기록: 현재 ' + currentW.length + '건 뒤에 ' + weightsToAdd.length + '건을 추가합니다.\n' +
      '(기존 기록은 지워지지 않습니다) 계속할까요?';
    if (!confirm(message)) {
      return;
    }

    localStorage.setItem('workoutRecords', JSON.stringify(current.concat(recordsToAdd)));
    localStorage.setItem('bodyWeights', JSON.stringify(currentW.concat(weightsToAdd)));
    renderRecords();
    renderBodyWeights();
    fileInput.value = '';
    alert('운동 기록 ' + recordsToAdd.length + '건, 체중 기록 ' + weightsToAdd.length + '건을 추가했습니다.');
  };
  reader.readAsText(file);
});

// 백업: 운동 기록과 체중 기록을 파일 하나로 내보내기
document.getElementById('export-button').addEventListener('click', function () {
  var records = JSON.parse(localStorage.getItem('workoutRecords') || '[]');
  var weights = JSON.parse(localStorage.getItem('bodyWeights') || '[]');
  if (records.length === 0 && weights.length === 0) {
    alert('내보낼 기록이 없습니다.');
    return;
  }
  var text = JSON.stringify({ workoutRecords: records, bodyWeights: weights }, null, 1);
  var blob = new Blob([text], { type: 'application/json' });
  var url = URL.createObjectURL(blob);
  var now = new Date();
  var y = now.getFullYear();
  var m = String(now.getMonth() + 1).padStart(2, '0');
  var d = String(now.getDate()).padStart(2, '0');
  var link = document.createElement('a');
  link.href = url;
  link.download = 'workout-backup-' + y + '-' + m + '-' + d + '.json';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  alert('운동 기록 ' + records.length + '건, 체중 기록 ' + weights.length + '건을 백업 파일로 내보냈습니다.');
});
// ===== 통계: 종목 선택 칸 채우기 =====
function getExerciseNames() {
    const records = JSON.parse(localStorage.getItem('workoutRecords')) || [];
    const names = [];
    records.forEach(function (record) {
        if (record.exercise && !names.includes(record.exercise)) {
            names.push(record.exercise);
        }
    });
    names.sort(function (a, b) {
        return a.localeCompare(b, 'ko');
    });
    return names;
}

function fillExerciseSelect() {
    const select = document.getElementById('chart-exercise');
    const message = document.getElementById('chart-message');
    const names = getExerciseNames();
    const current = select.value;

    select.innerHTML = '';
    names.forEach(function (name) {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        select.appendChild(option);
    });

    if (names.includes(current)) {
        select.value = current;
    }

    if (names.length === 0) {
        message.textContent = '기록이 없어 표시할 종목이 없습니다.';
    } else {
        message.textContent = '';
    }
}

fillExerciseSelect();
// ===== 통계: 종목별 중량 그래프 =====
let weightChart = null;

function drawWeightChart() {
    const select = document.getElementById('chart-exercise');
    const message = document.getElementById('chart-message');
    const exercise = select.value;

    if (weightChart) {
        weightChart.destroy();
        weightChart = null;
    }
    if (!exercise) {
        return;
    }

    const records = JSON.parse(localStorage.getItem('workoutRecords')) || [];
    const maxByDate = {};
    records.forEach(function (record) {
        if (record.exercise !== exercise) {
            return;
        }
        const w = Number(record.weight);
        if (!record.date || record.weight === '' || isNaN(w)) {
            return;
        }
        if (maxByDate[record.date] === undefined || w > maxByDate[record.date]) {
            maxByDate[record.date] = w;
        }
    });

    const dates = Object.keys(maxByDate).sort();
    if (dates.length === 0) {
        message.textContent = '이 종목은 중량 기록이 없습니다.';
        return;
    }
    message.textContent = '같은 날 여러 번 한 경우 가장 무거운 중량을 표시합니다.';

    weightChart = new Chart(document.getElementById('weight-chart'), {
        type: 'line',
        data: {
            labels: dates.map(function (d) { return d.slice(2); }),
            datasets: [{
                label: exercise + ' 중량(kg)',
                data: dates.map(function (d) { return maxByDate[d]; }),
                borderColor: '#2563eb',
                backgroundColor: '#2563eb',
                tension: 0.2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

document.getElementById('chart-exercise').addEventListener('change', drawWeightChart);

drawWeightChart();

// ===== 통계 탭을 열 때 목록과 그래프 새로 고치기 =====
function refreshStats() {
    fillExerciseSelect();
    drawWeightChart();
    renderBestList();
     drawBodyWeightChart();
}

// ===== 기록 목록 열기/접기 버튼 =====
document.getElementById('toggle-list-button').addEventListener('click', function () {
  var listBox = document.getElementById('record-list');
  var isHidden = listBox.style.display === 'none';
  listBox.style.display = isHidden ? '' : 'none';
  this.textContent = isHidden ? '기록 목록 접기' : '기록 목록 열기';
});

// ===== 통계: 종목별 최고 중량 목록 =====
function renderBestList() {
  var box = document.getElementById('best-list');
  var records = JSON.parse(localStorage.getItem('workoutRecords')) || [];
  var best = {};

  records.forEach(function (r) {
    var w = Number(r.weight);
    if (!r.exercise || r.weight === '' || isNaN(w)) {
      return;
    }
    var now = best[r.exercise];
    if (!now || w > now.weight || (w === now.weight && r.date < now.date)) {
      best[r.exercise] = { weight: w, date: r.date };
    }
  });

  var names = Object.keys(best).sort(function (a, b) {
    return a.localeCompare(b, 'ko');
  });
  var select = document.getElementById('best-exercise');
  var oldChoice = select.value; // 지금 고른 종목을 기억해 둠

  select.innerHTML = '';
  box.innerHTML = '';
  if (names.length === 0) {
    box.textContent = '표시할 기록이 없습니다.';
    return;
  }

  names.forEach(function (name) {
    var option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    select.appendChild(option);
  });

  if (names.indexOf(oldChoice) !== -1) {
    select.value = oldChoice; // 기록이 바뀌어도 고른 종목 유지
  }

  var chosen = select.value;
  var row = document.createElement('div');
  row.className = 'best-item';

  var left = document.createElement('span');
  left.textContent = chosen;

  var right = document.createElement('span');
  right.textContent = best[chosen].weight + 'kg · ' + best[chosen].date;

  row.appendChild(left);
  row.appendChild(right);
  box.appendChild(row);
  }


renderBestList();

// ===== 체중 기록: 저장 =====
function todayString() {
  var now = new Date();
  var y = now.getFullYear();
  var m = String(now.getMonth() + 1).padStart(2, '0');
  var d = String(now.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

document.getElementById('bw-date').value = todayString();

document.getElementById('bw-save-button').addEventListener('click', function () {
  var date = document.getElementById('bw-date').value;
  var weightText = document.getElementById('bw-weight').value;
  var weight = Number(weightText);
  var isTest = document.getElementById('bw-is-test').checked;

  if (date === '' || weightText === '' || isNaN(weight) || weight <= 0) {
    alert('날짜와 체중(0보다 큰 숫자)을 입력해 주세요.');
    return;
  }

  var records = JSON.parse(localStorage.getItem('bodyWeights')) || [];

  var sameIndex = -1;
  for (var i = 0; i < records.length; i++) {
    if (records[i].date === date) {
      sameIndex = i;
      break;
    }
  }

  if (sameIndex !== -1) {
    var ok = confirm(
      date + '에 이미 체중 ' + records[sameIndex].weight + 'kg이 기록되어 있습니다.\n' +
      weight + 'kg으로 바꿀까요?'
    );
    if (!ok) {
      return;
    }
    records[sameIndex].weight = weight;
    records[sameIndex].isTest = isTest;
  } else {
    records.push({ id: Date.now(), date: date, weight: weight, isTest: isTest });
  }

  localStorage.setItem('bodyWeights', JSON.stringify(records));
    renderBodyWeights();
  document.getElementById('bw-weight').value = '';
  document.getElementById('bw-message').textContent =
    date + ' 체중 ' + weight + 'kg 저장됨 (체중 기록 ' + records.length + '건)';
});

// ===== 체중 기록: 목록 보기와 삭제 =====
function renderBodyWeights() {
  var box = document.getElementById('bw-list');
  var records = JSON.parse(localStorage.getItem('bodyWeights')) || [];

  box.innerHTML = '';
  if (records.length === 0) {
    box.textContent = '저장된 체중 기록이 없습니다.';
    return;
  }

  records.sort(function (a, b) {
    if (a.date === b.date) {
      return 0;
    }
    return a.date < b.date ? 1 : -1;
  });

  records.forEach(function (r) {
    var row = document.createElement('div');
    row.className = 'best-item';

    var dateText = document.createElement('span');
    dateText.textContent = r.date + (r.isTest ? ' [테스트]' : '');

    var weightText = document.createElement('span');
    weightText.textContent = r.weight + 'kg';

    var delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'record-delete';
    delBtn.textContent = '🗑 삭제';
    delBtn.addEventListener('click', function () {
      deleteBodyWeight(r.id);
    });

    row.appendChild(dateText);
    row.appendChild(weightText);
    row.appendChild(delBtn);
    box.appendChild(row);
  });
}

function deleteBodyWeight(id) {
  var records = JSON.parse(localStorage.getItem('bodyWeights')) || [];

  var target = records.find(function (r) {
    return r.id === id;
  });
  if (!target) {
    return;
  }

  var ok = confirm(
    target.date + ' 체중 ' + target.weight + 'kg 기록을 삭제할까요?\n삭제하면 되돌릴 수 없습니다.'
  );
  if (!ok) {
    return;
  }

  var remain = records.filter(function (r) {
    return r.id !== id;
  });
  localStorage.setItem('bodyWeights', JSON.stringify(remain));
  renderBodyWeights();
}

document.getElementById('bw-toggle-button').addEventListener('click', function () {
  var listBox = document.getElementById('bw-list');
  var isHidden = listBox.style.display === 'none';
  listBox.style.display = isHidden ? '' : 'none';
  this.textContent = isHidden ? '체중 목록 접기' : '체중 목록 열기';
});

renderBodyWeights();

// ===== 통계: 체중 변화 그래프 =====
let bodyWeightChart = null;

// '2026-12-18' → 1970년부터 며칠째인지 (날짜 간격을 맞추기 위해 사용)
function dateToDay(dateText) {
  var p = dateText.split('-');
  return Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2])) / 86400000;
}

// 며칠째 숫자 → '2026-12-18'
function dayToDate(day) {
  return new Date(Math.round(day) * 86400000).toISOString().slice(0, 10);
}

function drawBodyWeightChart() {
  var message = document.getElementById('bw-chart-message');

  if (bodyWeightChart) {
    bodyWeightChart.destroy();
    bodyWeightChart = null;
  }

  var records = JSON.parse(localStorage.getItem('bodyWeights')) || [];
  var points = [];
  records.forEach(function (r) {
    var w = Number(r.weight);
    if (!r.date || isNaN(w)) {
      return;
    }
    points.push({ x: dateToDay(r.date), y: w, date: r.date });
  });
  points.sort(function (a, b) { return a.x - b.x; });

  if (points.length === 0) {
    message.textContent = '체중 기록이 없습니다. 📝 기록 탭에서 체중을 저장하면 여기에 그래프가 나옵니다.';
    return;
  }

  var first = points[0];
  var last = points[points.length - 1];
  if (points.length === 1) {
    message.textContent = '체중 기록이 1건입니다. 2건 이상이 되면 변화가 선으로 이어집니다.';
  } else {
    var diff = last.y - first.y;
    var sign = diff > 0 ? '+' : '';
    message.textContent =
      first.date + ' ' + first.y + 'kg → ' + last.date + ' ' + last.y + 'kg (' +
      sign + diff.toFixed(1) + 'kg)';
  }

  var xScale = {
    type: 'linear',
    ticks: {
      precision: 0,
      maxTicksLimit: 6,
      callback: function (v) {
        return dayToDate(v).slice(2);
      }
    }
  };
  if (points.length === 1) {
    xScale.min = first.x - 3;
    xScale.max = first.x + 3;
  }

  bodyWeightChart = new Chart(document.getElementById('body-weight-chart'), {
    type: 'line',
    data: {
      datasets: [{
        label: '체중(kg)',
        data: points,
        borderColor: '#16a34a',
        backgroundColor: '#16a34a',
        pointRadius: 4,
        tension: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: xScale,
        y: { grace: '5%' }
      },
      plugins: {
        tooltip: {
          callbacks: {
            title: function (items) {
              return dayToDate(items[0].parsed.x);
            },
            label: function (ctx) {
              return ctx.parsed.y + 'kg';
            }
          }
        }
      }
    }
  });
}

drawBodyWeightChart();
// ===== 달력 =====
let calYear = new Date().getFullYear();
let calMonth = new Date().getMonth(); // 0~11 (0이 1월)

function renderCalendar() {
  const title = document.getElementById('cal-title');
  const grid = document.getElementById('cal-grid');
  title.textContent = calYear + '년 ' + (calMonth + 1) + '월';

  const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
  let html = '';
  for (const name of dayNames) {
    html += '<div class="cal-dayname">' + name + '</div>';
  }

  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const lastDate = new Date(calYear, calMonth + 1, 0).getDate();
  for (let i = 0; i < firstDay; i++) {
    html += '<div class="cal-cell cal-empty"></div>';
  }

  const today = new Date();
  const workoutDates = getWorkoutDateSet();
  for (let d = 1; d <= lastDate; d++) {
    const isToday = (today.getFullYear() === calYear &&
                     today.getMonth() === calMonth &&
                     today.getDate() === d);
        const dateStr = calYear + '-' + String(calMonth + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    const hasWorkout = workoutDates.has(dateStr);             
           html += '<div class="cal-cell' + (isToday ? ' cal-today' : '') + (hasWorkout ? ' cal-workout' : '') + '" data-date="' + dateStr + '">' + d + '</div>';
  }
  grid.innerHTML = html;
  updateCalendarSummary(workoutDates);
}

document.getElementById('cal-prev-button').addEventListener('click', function () {
  calMonth--;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  renderCalendar();
});

document.getElementById('cal-next-button').addEventListener('click', function () {
  calMonth++;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  renderCalendar();
});

renderCalendar();
// ----- 운동한 날짜 목록 -----
function getWorkoutDateSet() {
  const includeTest = document.getElementById('cal-include-test').checked;
  const records = JSON.parse(localStorage.getItem('workoutRecords') || '[]');
  const dates = new Set();
  for (const r of records) {
    if (r.isTest && !includeTest) continue;
    dates.add(r.date);
  }
  return dates;
}

// 체크 칸을 바꾸면 달력 다시 그리기
document.getElementById('cal-include-test').addEventListener('change', renderCalendar);

// 하단 메뉴를 누를 때마다 달력도 최신 기록으로 다시 그리기
document.querySelectorAll('.bottom-menu button').forEach(function (btn) {
  btn.addEventListener('click', renderCalendar);
});// ----- 날짜를 누르면 그날 기록 보기 -----
document.getElementById('cal-grid').addEventListener('click', function (e) {
  const cell = e.target.closest('.cal-cell');
  if (!cell || !cell.dataset.date) return;
  showCalendarDetail(cell.dataset.date);
});

function showCalendarDetail(dateStr) {
  const box = document.getElementById('cal-detail');
  const includeTest = document.getElementById('cal-include-test').checked;
  const all = JSON.parse(localStorage.getItem('workoutRecords') || '[]');
  const records = all.filter(function (r) {
    return r.date === dateStr && (includeTest || !r.isTest);
  });
  records.sort(function (a, b) {
    return (Number(a.order) || 0) - (Number(b.order) || 0);
  });

  box.innerHTML = '';

  const title = document.createElement('div');
  title.className = 'cal-detail-title';
  title.textContent = dateStr + ' 운동 기록 (' + records.length + '건)';
  box.appendChild(title);

  if (records.length === 0) {
    const none = document.createElement('div');
    none.textContent = '이 날은 운동 기록이 없습니다.';
    box.appendChild(none);
    return;
  }

  for (const r of records) {
    const item = document.createElement('div');
    item.className = 'cal-detail-item';
    let text = (r.order ? r.order + '. ' : '') + r.exercise + ' (' + r.part + ') - ' +
               r.sets + '세트 × ' + r.weight + 'kg × ' + r.reps + '회';
    if (r.condition) text += ' · 컨디션 ' + r.condition;
    if (r.isTest) text += ' [테스트]';
    item.textContent = text;
    box.appendChild(item);
  }
}
// ----- 월별 운동 횟수와 출석률 -----
function updateCalendarSummary(workoutDates) {
  const prefix = calYear + '-' + String(calMonth + 1).padStart(2, '0') + '-';
  let count = 0;
  for (const dt of workoutDates) {
    if (dt.startsWith(prefix)) count++;
  }

  const today = new Date();
  const lastDate = new Date(calYear, calMonth + 1, 0).getDate();
  const viewIndex = calYear * 12 + calMonth;
  const todayIndex = today.getFullYear() * 12 + today.getMonth();

  let baseDays;
  if (viewIndex < todayIndex) {
    baseDays = lastDate;
  } else if (viewIndex === todayIndex) {
    baseDays = today.getDate();
  } else {
    baseDays = 0;
  }

  const box = document.getElementById('cal-summary');
  if (baseDays === 0) {
    box.textContent = '아직 오지 않은 달입니다. 출석률 -';
  } else {
    const rate = Math.round(count / baseDays * 100);
    box.textContent = '운동 ' + count + '일 / 기준 ' + baseDays + '일 · 출석률 ' + rate + '%';
  }
}
// 눈바디 사진 날짜 칸에 오늘 날짜 넣기
(function () {
  var photoDateInput = document.getElementById('photo-date');
  if (photoDateInput) {
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, '0');
    var d = String(now.getDate()).padStart(2, '0');
    photoDateInput.value = y + '-' + m + '-' + d;
  }
})();
// ===== 눈바디 사진 저장 (IndexedDB) =====
var PHOTO_DB_NAME = 'workoutPhotoDB';
var PHOTO_STORE = 'photos';

function openPhotoDB() {
  return new Promise(function (resolve, reject) {
    var req = indexedDB.open(PHOTO_DB_NAME, 1);
    req.onupgradeneeded = function () {
      var db = req.result;
      if (!db.objectStoreNames.contains(PHOTO_STORE)) {
        db.createObjectStore(PHOTO_STORE, { keyPath: 'id', autoIncrement: true });
      }
    };
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error); };
  });
}

function resizeImageToBlob(file, maxSize, quality) {
  return new Promise(function (resolve, reject) {
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var w = img.naturalWidth;
      var h = img.naturalHeight;
      var scale = Math.min(1, maxSize / Math.max(w, h));
      var canvas = document.createElement('canvas');
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(function (blob) {
        URL.revokeObjectURL(url);
        if (blob) { resolve(blob); } else { reject(new Error('변환 실패')); }
      }, 'image/jpeg', quality);
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      reject(new Error('사진을 읽을 수 없습니다.'));
    };
    img.src = url;
  });
}

async function savePhotoRecord() {
  var dateInput = document.getElementById('photo-date');
  var fileInput = document.getElementById('photo-file');
  var message = document.getElementById('photo-message');

  if (!dateInput.value) {
    message.textContent = '날짜를 선택해 주세요.';
    return;
  }
  if (!fileInput.files || fileInput.files.length === 0) {
    message.textContent = '사진을 먼저 선택해 주세요.';
    return;
  }

  try {
    message.textContent = '저장 중...';
    var blob = await resizeImageToBlob(fileInput.files[0], 1280, 0.8);
    var db = await openPhotoDB();
    await new Promise(function (resolve, reject) {
      var tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).add({ date: dateInput.value, blob: blob });
      tx.oncomplete = resolve;
      tx.onerror = function () { reject(tx.error); };
    });
    db.close();
        fileInput.value = '';
    message.textContent = '저장 완료 (' + Math.round(blob.size / 1024) + 'KB)';
    renderPhotoList();
  } catch (e) {
    message.textContent = '저장 실패: ' + e.message;
  }
}

document.getElementById('photo-save-button').addEventListener('click', savePhotoRecord);
// ===== 눈바디 사진 목록 조회 =====
var photoObjectUrls = [];

function getAllPhotos() {
  return openPhotoDB().then(function (db) {
    return new Promise(function (resolve, reject) {
      var req = db.transaction(PHOTO_STORE, 'readonly').objectStore(PHOTO_STORE).getAll();
      req.onsuccess = function () { db.close(); resolve(req.result); };
      req.onerror = function () { db.close(); reject(req.error); };
    });
  });
}

async function renderPhotoList() {
  var listEl = document.getElementById('photo-list');
  if (!listEl) { return; }

  photoObjectUrls.forEach(function (u) { URL.revokeObjectURL(u); });
  photoObjectUrls = [];

  try {
    var photos = await getAllPhotos();
    if (photos.length === 0) {
      listEl.innerHTML = '<p>저장된 사진이 없습니다.</p>';
      return;
    }
    photos.sort(function (a, b) {
      if (a.date !== b.date) { return a.date < b.date ? 1 : -1; }
      return b.id - a.id;
    });
    setupCompare(photos);
    listEl.innerHTML = '';
    photos.forEach(function (p) {
      var url = URL.createObjectURL(p.blob);
      photoObjectUrls.push(url);

      var card = document.createElement('div');
      card.className = 'photo-card';

      var dateEl = document.createElement('div');
      dateEl.className = 'photo-card-date';
      dateEl.textContent = p.date;

      var img = document.createElement('img');
      img.src = url;
      img.alt = p.date + ' 눈바디';
var delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'photo-delete-button';
      delBtn.textContent = '삭제';
      delBtn.addEventListener('click', function () {
        deletePhotoRecord(p.id, p.date);
      });
      card.appendChild(dateEl);
      card.appendChild(img);
      card.appendChild(delBtn);
      listEl.appendChild(card);
    });
  } catch (e) {
    listEl.textContent = '사진 목록을 불러오지 못했습니다: ' + e.message;
  }
}

renderPhotoList();
// ===== 눈바디 사진 삭제 =====
async function deletePhotoRecord(id, date) {
  if (!confirm(date + ' 사진을 삭제할까요?\n삭제하면 되돌릴 수 없습니다.')) {
    return;
  }
  try {
    var db = await openPhotoDB();
    await new Promise(function (resolve, reject) {
      var tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).delete(id);
      tx.oncomplete = resolve;
      tx.onerror = function () { reject(tx.error); };
    });
    db.close();
    renderPhotoList();
  } catch (e) {
    alert('삭제 실패: ' + e.message);
  }
}
// ===== 눈바디 사진 비교 =====
var comparePhotos = [];
var compareUrls = [];

function setupCompare(photos) {
  var leftSel = document.getElementById('compare-left');
  var rightSel = document.getElementById('compare-right');
  var msg = document.getElementById('compare-message');
  if (!leftSel || !rightSel) { return; }

  comparePhotos = photos;
  leftSel.innerHTML = '';
  rightSel.innerHTML = '';

  if (photos.length < 2) {
    msg.textContent = '비교하려면 사진이 2장 이상 필요합니다.';
    showComparePhotos();
    return;
  }
  msg.textContent = '';

  photos.forEach(function (p) {
    var sameDate = photos.filter(function (q) { return q.date === p.date; }).length;
    var label = sameDate > 1 ? p.date + ' (' + p.id + '번)' : p.date;
    [leftSel, rightSel].forEach(function (sel) {
      var opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = label;
      sel.appendChild(opt);
    });
  });

  // photos는 최근 날짜가 맨 앞이므로: 왼쪽=가장 오래된 것, 오른쪽=가장 최근 것
  leftSel.value = photos[photos.length - 1].id;
  rightSel.value = photos[0].id;
  showComparePhotos();
}

function showComparePhotos() {
  compareUrls.forEach(function (u) { URL.revokeObjectURL(u); });
  compareUrls = [];

  var pairs = [
    ['compare-left', 'compare-left-img'],
    ['compare-right', 'compare-right-img']
  ];
  pairs.forEach(function (pair) {
    var sel = document.getElementById(pair[0]);
    var img = document.getElementById(pair[1]);
    var photo = comparePhotos.find(function (p) {
      return String(p.id) === sel.value;
    });
    if (photo) {
      var url = URL.createObjectURL(photo.blob);
      compareUrls.push(url);
      img.src = url;
      img.style.display = '';
    } else {
      img.removeAttribute('src');
      img.style.display = 'none';
    }
  });
}

document.getElementById('compare-left').addEventListener('change', showComparePhotos);
document.getElementById('compare-right').addEventListener('change', showComparePhotos);
// 기록 입력 화면의 날짜를 오늘 날짜로 자동 입력
function fillRecordDateWithToday() {
  const dateInput = document.getElementById('input-date');
  if (!dateInput || dateInput.value) return;
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  dateInput.value = y + '-' + m + '-' + d;
}
fillRecordDateWithToday();
// 최고 중량: 열기/닫기 버튼, 종목 선택
document.getElementById('best-toggle-button').addEventListener('click', function () {
  var box = document.getElementById('best-box');
  if (box.style.display === 'none') {
    box.style.display = 'block';
    this.textContent = '최고 중량 닫기';
  } else {
    box.style.display = 'none';
    this.textContent = '최고 중량 열기';
  }
});

document.getElementById('best-exercise').addEventListener('change', renderBestList);