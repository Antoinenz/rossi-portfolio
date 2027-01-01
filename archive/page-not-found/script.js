const body = document.body;

        const gridContainer = document.createElement('div');

        gridContainer.style.position = 'fixed';

        gridContainer.style.top = '0';

        gridContainer.style.left = '0';

        gridContainer.style.padding = '0';

        gridContainer.style.margin = '0';

        gridContainer.style.width = '120%';

        gridContainer.style.height = '120%';

        gridContainer.style.overflow = 'hidden';

        gridContainer.style.zIndex = '-5';

        gridContainer.style.display = 'grid';

        gridContainer.style.gridTemplateColumns = 'repeat(auto-fill, 50px)';

        gridContainer.style.gridTemplateRows = 'repeat(auto-fill, 50px)';

        gridContainer.style.pointerEvents = 'none';

        body.appendChild(gridContainer);



        for (let i = 0; i < 4000; i++) {

            const icon = document.createElement('i');

            icon.className = 'fa-solid fa-triangle-exclamation';

            icon.style.fontSize = '2rem';

            icon.style.color = `#00000010`;

                     

            gridContainer.appendChild(icon);

        }



        let xOffset = 0;

        let yOffset = 0;



        function animateGrid() {

            xOffset -= 0.3;

            yOffset -= 0.3;

            gridContainer.style.transform = `translate(calc(${xOffset % 50}px - -10px), calc(${yOffset % 50}px - -10px))`;

            requestAnimationFrame(animateGrid);

        }



        animateGrid();



        window.addEventListener('load', () => {

            const loader = document.querySelector('.loading');

            const gridContainer = document.querySelector('div[style*="grid"]');

            

            window.setTimeout(() => {

                loader.classList.add('loader_close');

                document.querySelector('.container').classList.add('container_show');

            }, 1000); // Delay to ensure the loader is visible before animation

        });