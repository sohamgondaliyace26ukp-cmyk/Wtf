// WTF mini project - Student Report Card (Attendance + Marks) //

var appName = "Student Report Card";
let count = 0;
const minimum = 75;       // minimum attendance percentage
const passMarks = 40;     // minimum marks percentage

var subjects = ["Maths", "Physics", "English", "Programming"];

var form = document.getElementById("myForm");
var resultDiv = document.getElementById("result");
var historyList = document.getElementById("historyList");
var resetBtn = document.getElementById("resetBtn");
var calcBtn = document.getElementById("calcBtn");

function calculatePercentage(value, total) {
  var percentage = (value / total) * 100;
  return percentage;
}

function getGrade(percentage) {
  var grade;
  var tens = Math.floor(percentage / 10);

  switch (tens) {
    case 10:
    case 9:
      grade = "Excellent";
      break;
    case 8:
      grade = "Very Good";
      break;
    case 7:
      grade = "Good";
      break;
    default:
      grade = "Poor";
  }
  return grade;
}

function classesNeeded(attended, total) {
  for (var i = 0; i <= 500; i++) {
    var newPercentage = ((attended + i) / (total + i)) * 100;
    if (newPercentage >= minimum) {
      return i;
    }
  }
  return 0;
}

function clearErrors() {
  document.getElementById("nameError").innerHTML = "";
  document.getElementById("emailError").innerHTML = "";
  document.getElementById("mobileError").innerHTML = "";
  document.getElementById("subjectError").innerHTML = "";
}

function validateForm() {
  var name = document.getElementById("name").value.trim();
  var email = document.getElementById("email").value.trim();
  var mobile = document.getElementById("mobile").value.trim();

  // regular expressions
  var nameRegex = /^[A-Za-z ]{3,30}$/;
  var emailRegex = /^[^ ]+@[^ ]+\.[a-z]{2,}$/;
  var mobileRegex = /^[6-9][0-9]{9}$/;

  var isValid = true;

  // clear old error messages
  clearErrors();

  if (!nameRegex.test(name)) {
    document.getElementById("nameError").innerHTML = "Enter a valid name (letters only).";
    isValid = false;
  }

  if (!emailRegex.test(email)) {
    document.getElementById("emailError").innerHTML = "Enter a valid email.";
    isValid = false;
  }

  if (!mobileRegex.test(mobile)) {
    document.getElementById("mobileError").innerHTML = "Enter a valid 10 digit mobile number.";
    isValid = false;
  }

  // check every subject
  for (var i = 1; i <= 4; i++) {
    var attended = document.getElementById("att" + i).value;
    var total = document.getElementById("tot" + i).value;
    var marks = document.getElementById("mark" + i).value;
    var subjectName = subjects[i - 1];

    if (attended === "" || total === "" || marks === "") {
      document.getElementById("subjectError").innerHTML = subjectName + ": fill in all the boxes.";
      isValid = false;
      break;
    } else if (Number(total) <= 0) {
      document.getElementById("subjectError").innerHTML = subjectName + ": total classes must be more than 0.";
      isValid = false;
      break;
    } else if (Number(attended) < 0 || Number(attended) > Number(total)) {
      document.getElementById("subjectError").innerHTML = subjectName + ": attended classes must be between 0 and total classes.";
      isValid = false;
      break;
    } else if (Number(marks) < 0 || Number(marks) > 100) {
      document.getElementById("subjectError").innerHTML = subjectName + ": marks must be between 0 and 100.";
      isValid = false;
      break;
    }
  }

  return isValid;
}

// Runs when Generate Report is clicked
form.addEventListener("submit", function (event) {
  event.preventDefault();

  if (validateForm() == false) {
    return;
  }

  var name = document.getElementById("name").value.trim();

  var allAttended = 0;
  var allClasses = 0;
  var allMarks = 0;

  // table showing every subject
  var table = "<table class='reportTable'>" +
              "<tr><th>Subject</th><th>Attendance</th><th>Marks</th></tr>";

  for (var i = 1; i <= 4; i++) {
    var attended = Number(document.getElementById("att" + i).value);
    var total = Number(document.getElementById("tot" + i).value);
    var marks = Number(document.getElementById("mark" + i).value);

    var subjectPercentage = calculatePercentage(attended, total);

    allAttended = allAttended + attended;
    allClasses = allClasses + total;
    allMarks = allMarks + marks;

    // low attendance in a subject is shown in red
    var colour = "black";
    if (subjectPercentage < minimum) {
      colour = "red";
    }

    table = table + "<tr><td>" + subjects[i - 1] + "</td>" +
            "<td style='color:" + colour + "'>" + subjectPercentage.toFixed(2) + "%</td>" +
            "<td>" + marks + " / 100</td></tr>";
  }

  table = table + "</table>";

  // overall attendance and overall marks
  var attendancePercentage = calculatePercentage(allAttended, allClasses);
  var marksPercentage = calculatePercentage(allMarks, 400);
  var grade = getGrade(marksPercentage);

  // attendance and marks together decide the final remark
  var message = "";
  if (attendancePercentage >= minimum && marksPercentage >= passMarks) {
    message = "Good standing. Eligible for the exam.";
    resultDiv.style.backgroundColor = "lightgreen";
  } else if (attendancePercentage >= minimum && marksPercentage < passMarks) {
    message = "Eligible for the exam, but marks are low. Study harder.";
    resultDiv.style.backgroundColor = "khaki";
  } else if (attendancePercentage < minimum && marksPercentage >= passMarks) {
    var need = classesNeeded(allAttended, allClasses);
    message = "Marks are fine, but attendance is low. Attend " + need + " more classes to be eligible.";
    resultDiv.style.backgroundColor = "khaki";
  } else {
    var need2 = classesNeeded(allAttended, allClasses);
    message = "Not eligible. Attendance and marks are both low. Attend " + need2 + " more classes and improve marks.";
    resultDiv.style.backgroundColor = "lightcoral";
  }

  // change content
  resultDiv.innerHTML = "<b>" + name + "</b><br>" +
                        table +
                        "Overall Attendance: " + attendancePercentage.toFixed(2) + "%<br>" +
                        "Total Marks: " + allMarks + " / 400 (" + marksPercentage.toFixed(2) + "%)<br>" +
                        "Grade: " + grade + "<br>" +
                        "<b>" + message + "</b>";

  count++;
  var item = document.createElement("li");
  item.textContent = count + ". " + name + " - Attendance " + attendancePercentage.toFixed(2) +
                     "%, Marks " + marksPercentage.toFixed(2) + "%";
  historyList.appendChild(item);

  // Remove the item
  item.addEventListener("click", function () {
    item.remove();
  });
});

resetBtn.addEventListener("click", function () {
  form.reset();
  resultDiv.innerHTML = "Report will be shown here.";
  resultDiv.style.backgroundColor = "#ecf0f1";
  clearErrors();
});

// mouseover and mouseout events on Generate Report button
calcBtn.addEventListener("mouseover", function () {
  calcBtn.style.backgroundColor = "green";
});
calcBtn.addEventListener("mouseout", function () {
  calcBtn.style.backgroundColor = "#2980b9";
});

// keyup event: check mobile number while typing
document.getElementById("mobile").addEventListener("keyup", function () {
  var mobile = document.getElementById("mobile").value;
  var mobileRegex = /^[6-9][0-9]{9}$/;

  if (mobileRegex.test(mobile)) {
    document.getElementById("mobileError").innerHTML = "";
  } else {
    document.getElementById("mobileError").innerHTML = "Enter a valid 10 digit mobile number.";
  }
});

// Double click on the heading to change its colour
document.querySelector("h1").addEventListener("dblclick", function () {
  this.style.color = "yellow";
});

console.log(appName + " loaded");
