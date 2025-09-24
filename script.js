document.addEventListener('DOMContentLoaded', () => {
    // --- Referências Globais ---
    const body = document.body;
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    const completionMessage = document.getElementById('completion-message');

    // Planner Diário
    const taskInput = document.getElementById('task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');
    const notesArea = document.getElementById('notes-area');
    const saveNotesBtn = document.getElementById('save-notes-btn');

    // Metas Diárias
    const goalInput = document.getElementById('goal-input');
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    let completedTasksCount = 0;
    const resetProgressBtn = document.getElementById('reset-progress-btn');

    // Pomodoro Timer
    const workTimeInput = document.getElementById('work-time');
    const breakTimeInput = document.getElementById('break-time');
    const minutesDisplay = document.getElementById('minutes');
    const secondsDisplay = document.getElementById('seconds');
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const resetBtn = document.getElementById('reset-btn');
    const timerStatus = document.getElementById('timer-status');
    const alarmSound = document.getElementById('alarm-sound');

    // Matérias & Links
    const subjectNameInput = document.getElementById('subject-name-input');
    const addSubjectBtn = document.getElementById('add-subject-btn');
    const subjectList = document.getElementById('subject-list');

    // Cronograma
    const scheduleTableBody = document.querySelector('#schedule-table tbody');
    const daysOfWeek = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const fixedHours = ['8:00', '9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

    // --- Animação de Conclusão ---
    const showCompletionMessage = () => {
        completionMessage.classList.add('show');
        setTimeout(() => {
            completionMessage.classList.remove('show');
        }, 1500);
    };

    // --- Funcionalidades do Tema (Modo Escuro/Claro) ---
    const loadTheme = () => {
        const theme = localStorage.getItem('theme') || 'light';
        body.classList.toggle('dark-mode', theme === 'dark');
        themeToggleBtn.innerHTML = theme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    };

    themeToggleBtn.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
        const currentTheme = body.classList.contains('dark-mode') ? 'dark' : 'light';
        localStorage.setItem('theme', currentTheme);
        themeToggleBtn.innerHTML = currentTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    });

    // --- Funcionalidades das Abas ---
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            const tabId = button.dataset.tab;
            document.getElementById(tabId).classList.add('active');
            button.classList.add('active');
        });
    });

    // --- Funcionalidades da Lista de Tarefas (Planner) ---
    const loadTasks = () => {
        const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        tasks.forEach(task => createTaskElement(task.text));
    };

    const saveTasks = () => {
        const tasks = [];
        document.querySelectorAll('#task-list li').forEach(li => {
            tasks.push({ text: li.querySelector('.task-text').textContent });
        });
        localStorage.setItem('tasks', JSON.stringify(tasks));
    };

    const createTaskElement = (taskText) => {
        const li = document.createElement('li');
        
        const span = document.createElement('span');
        span.classList.add('task-text');
        span.textContent = taskText;

        const taskActions = document.createElement('div');
        taskActions.classList.add('task-actions');

        const completeBtn = document.createElement('button');
        completeBtn.classList.add('complete-btn');
        completeBtn.innerHTML = '<i class="fas fa-check"></i>';
        completeBtn.title = 'Marcar como concluída';
        
        const deleteBtn = document.createElement('button');
        deleteBtn.classList.add('delete-btn');
        deleteBtn.innerHTML = '<i class="fas fa-trash-alt"></i>';
        deleteBtn.title = 'Excluir tarefa';

        li.appendChild(span);
        taskActions.appendChild(completeBtn);
        taskActions.appendChild(deleteBtn);
        li.appendChild(taskActions);
        taskList.appendChild(li);

        completeBtn.addEventListener('click', () => {
            li.remove();
            saveTasks();
            showCompletionMessage();
            
            completedTasksCount++; 
            localStorage.setItem('completedTasksCount', completedTasksCount);
            
            updateProgress();
        });
        
        deleteBtn.addEventListener('click', () => {
            li.remove();
            saveTasks();
        });
    };

    const addTask = () => {
        const taskText = taskInput.value.trim();
        if (taskText !== '') {
            createTaskElement(taskText);
            taskInput.value = '';
            saveTasks();
        }
    };

    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    // --- Funções para o Progresso e Reset ---
    const updateProgress = () => {
        const totalTasks = parseInt(goalInput.value) || 1;
        const progressPercentage = (completedTasksCount / totalTasks) * 100;
        
        progressBar.style.width = `${progressPercentage > 100 ? 100 : progressPercentage}%`;
        progressText.textContent = `${completedTasksCount} de ${totalTasks} tarefas concluídas.`;
        
        localStorage.setItem('dailyGoal', totalTasks);
    };

    const resetDailyProgress = () => {
        if (confirm('Tem certeza que deseja reiniciar o seu progresso diário?')) {
            completedTasksCount = 0;
            localStorage.setItem('completedTasksCount', 0);
            taskList.innerHTML = '';
            localStorage.removeItem('tasks');
            updateProgress();
            alert('Progresso diário resetado!');
        }
    };
    
    goalInput.addEventListener('change', updateProgress);
    resetProgressBtn.addEventListener('click', resetDailyProgress);

    // --- Funcionalidades de Notas Rápidas ---
    const loadNotes = () => {
        notesArea.value = localStorage.getItem('notes') || '';
    };

    saveNotesBtn.addEventListener('click', () => {
        localStorage.setItem('notes', notesArea.value);
        alert('Notas salvas com sucesso!');
    });

    // --- Funcionalidades do Pomodoro Timer ---
    let timer;
    let timeInSeconds;
    let isWorkingSession = true;

    const setTimerTime = () => {
        const workMinutes = parseInt(workTimeInput.value) || 25;
        const breakMinutes = parseInt(breakTimeInput.value) || 5;
        timeInSeconds = isWorkingSession ? workMinutes * 60 : breakMinutes * 60;
        updateDisplay();
    };

    const updateDisplay = () => {
        const minutes = Math.floor(timeInSeconds / 60);
        const seconds = timeInSeconds % 60;
        minutesDisplay.textContent = minutes < 10 ? `0${minutes}` : minutes;
        secondsDisplay.textContent = seconds < 10 ? `0${seconds}` : seconds;
    };

    const startTimer = () => {
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-block';
        timerStatus.textContent = isWorkingSession ? 'Hora de Focar!' : 'Hora de Pausar!';

        timer = setInterval(() => {
            if (timeInSeconds > 0) {
                timeInSeconds--;
                updateDisplay();
            } else {
                clearInterval(timer);
                alarmSound.play();
                
                isWorkingSession = !isWorkingSession;
                setTimerTime();
                startBtn.style.display = 'inline-block';
                pauseBtn.style.display = 'none';
                timerStatus.textContent = isWorkingSession ? 'Pronto para começar!' : 'Pausa concluída! Hora de focar.';
                alert(isWorkingSession ? 'Sessão de estudo concluída! Hora da pausa.' : 'Pausa concluída! Hora de focar.');
            }
        }, 1000);
    };

    const pauseTimer = () => {
        clearInterval(timer);
        startBtn.style.display = 'inline-block';
        pauseBtn.style.display = 'none';
        timerStatus.textContent = 'Timer Pausado.';
    };

    const resetTimer = () => {
        pauseTimer();
        alarmSound.pause();
        alarmSound.currentTime = 0;
        isWorkingSession = true;
        setTimerTime();
        timerStatus.textContent = 'Pronto para começar!';
    };

    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);
    workTimeInput.addEventListener('change', resetTimer);
    breakTimeInput.addEventListener('change', resetTimer);

    // --- Funcionalidades de Matérias & Links ---
    const loadSubjects = () => {
        const subjects = JSON.parse(localStorage.getItem('subjects')) || {};
        for (const subjectName in subjects) {
            createSubjectElement(subjectName, subjects[subjectName]);
        }
    };

    const saveSubjects = () => {
        const subjects = {};
        document.querySelectorAll('.subject-item').forEach(subjectItem => {
            const subjectName = subjectItem.querySelector('h3').textContent;
            subjects[subjectName] = [];
            subjectItem.querySelectorAll('.link-item').forEach(linkItem => {
                const linkText = linkItem.querySelector('.link-text').textContent;
                const linkHref = linkItem.querySelector('.link-text').href;
                subjects[subjectName].push({ text: linkText, href: linkHref });
            });
        });
        localStorage.setItem('subjects', JSON.stringify(subjects));
    };

    const createSubjectElement = (subjectName, links = []) => {
        const subjectItem = document.createElement('div');
        subjectItem.classList.add('card', 'subject-item');
        subjectItem.dataset.name = subjectName;

        const subjectHeader = document.createElement('div');
        subjectHeader.classList.add('subject-header');
        subjectHeader.innerHTML = `<h3>${subjectName}</h3>
                                   <button class="delete-subject-btn" title="Excluir matéria"><i class="fas fa-trash-alt"></i></button>`;

        const linkInputContainer = document.createElement('div');
        linkInputContainer.classList.add('link-input-container');
        linkInputContainer.innerHTML = `
            <input type="text" class="link-name-input" placeholder="Título do link">
            <input type="url" class="link-url-input" placeholder="URL (ex: https://...)">
            <button class="add-link-btn"><i class="fas fa-plus"></i></button>
        `;

        const linkList = document.createElement('ul');
        linkList.classList.add('link-list');
        
        links.forEach(link => createLinkElement(linkList, link.text, link.href));
        
        subjectItem.appendChild(subjectHeader);
        subjectItem.appendChild(linkInputContainer);
        subjectItem.appendChild(linkList);
        subjectList.appendChild(subjectItem);

        const deleteSubjectBtn = subjectItem.querySelector('.delete-subject-btn');
        deleteSubjectBtn.addEventListener('click', () => {
            subjectItem.remove();
            saveSubjects();
        });

        const addLinkBtn = subjectItem.querySelector('.add-link-btn');
        addLinkBtn.addEventListener('click', () => {
            const linkNameInput = subjectItem.querySelector('.link-name-input');
            const linkUrlInput = subjectItem.querySelector('.link-url-input');
            const linkText = linkNameInput.value.trim();
            const linkUrl = linkUrlInput.value.trim();
            if (linkText && linkUrl) {
                createLinkElement(linkList, linkText, linkUrl);
                linkNameInput.value = '';
                linkUrlInput.value = '';
                saveSubjects();
            }
        });
    };

    const createLinkElement = (parentList, text, href) => {
        const linkItem = document.createElement('li');
        linkItem.classList.add('link-item');
        linkItem.draggable = true;
        linkItem.innerHTML = `
            <a href="${href}" target="_blank" rel="noopener noreferrer" class="link-text">${text}</a>
            <div class="link-actions">
                <button class="complete-btn"><i class="fas fa-check"></i></button>
                <button class="delete-link-btn"><i class="fas fa-trash-alt"></i></button>
            </div>
        `;
        parentList.appendChild(linkItem);

        const completeBtn = linkItem.querySelector('.complete-btn');
        completeBtn.addEventListener('click', () => {
            linkItem.remove();
            saveSubjects();
            showCompletionMessage();
        });

        const deleteLinkBtn = linkItem.querySelector('.delete-link-btn');
        deleteLinkBtn.addEventListener('click', () => {
            linkItem.remove();
            saveSubjects();
        });
    };

    addSubjectBtn.addEventListener('click', () => {
        const subjectName = subjectNameInput.value.trim();
        if (subjectName !== '') {
            createSubjectElement(subjectName);
            subjectNameInput.value = '';
            saveSubjects();
        }
    });

    // --- Funcionalidades do Cronograma ---
    const loadSchedule = () => {
        const schedule = JSON.parse(localStorage.getItem('schedule')) || {};
        scheduleTableBody.innerHTML = '';

        fixedHours.forEach(time => {
            const row = document.createElement('tr');
            const timeCell = document.createElement('td');
            timeCell.textContent = time;
            row.appendChild(timeCell);

            daysOfWeek.forEach(day => {
                const dayCell = document.createElement('td');
                dayCell.contentEditable = "true";
                dayCell.dataset.label = day;
                dayCell.dataset.time = time;
                
                dayCell.textContent = schedule[day] && schedule[day][time] ? schedule[day][time] : '';

                dayCell.addEventListener('blur', (e) => {
                    const cellContent = e.target.textContent.trim();
                    const currentDay = e.target.dataset.label;
                    const currentTime = e.target.dataset.time;
                    
                    const currentSchedule = JSON.parse(localStorage.getItem('schedule')) || {};
                    if (!currentSchedule[currentDay]) {
                        currentSchedule[currentDay] = {};
                    }
                    currentSchedule[currentDay][currentTime] = cellContent;
                    
                    localStorage.setItem('schedule', JSON.stringify(currentSchedule));
                });
                
                row.appendChild(dayCell);
            });
            scheduleTableBody.appendChild(row);
        });
    };

    // --- Inicialização ---
    loadTheme();
    loadTasks();
    loadNotes();
    loadSubjects();
    loadSchedule();
    setTimerTime();
    
    const loadProgress = () => {
        completedTasksCount = parseInt(localStorage.getItem('completedTasksCount')) || 0;
        const dailyGoal = parseInt(localStorage.getItem('dailyGoal')) || 5;
        goalInput.value = dailyGoal;
        updateProgress();
    };
    loadProgress();
});