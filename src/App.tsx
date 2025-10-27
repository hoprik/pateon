// App.tsx
import './App.css'
import {useEffect, useRef, useState} from "react";
import * as THREE from 'three';
import {EXRLoader} from 'three/examples/jsm/loaders/EXRLoader.js';
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {OrbitControls} from "three/addons/controls/OrbitControls.js";

type Slide = {
    title: string
    text: string,
    position: THREE.Vector3,
    target: THREE.Vector3, // добавляем target вместо rotation
    textPosition: 'left' | 'right' | 'top' | 'bottom'
}

const slides: Slide[] = [
    {
        title: "Статуя Зевса в Олимпии",
        text: "",
        position: new THREE.Vector3(0, 50, 100),
        target: new THREE.Vector3(0, 0, 0),
        textPosition: 'right'
    },
    {
        title: "Статуя Зевса в Олимпии",
        text: "Статуя Зевса в Олимпии - единственное из Семи чудес света, которое располагалось в материковой Греции, в священном городе Олимпияю Статуя Зевса в Олимпии — третье чудо света Древнего мира. Была воздвигнута в V веке до нашей эры.  Мраморный храм Зевса превосходил по размерам все существовавшие на тот момент храмы.",
        position: new THREE.Vector3(100, 30, 100),
        target: new THREE.Vector3(0, 0, 0),
        textPosition: 'left'
    },
    {
        title: "Происхождение",
        text: "Статуя Зевса в Олимпии была создана в V веке до нашей эры когда Она была воздвигнута в храме Зевса, который был сооружен в 472 году до н. э. и завершен в 456 году до н. э. Строительство храма заняло около 10 лет. реки решили пригласить знаменитого афинского скульптора Фидия для создания статуи Зевса. о его приказу была построена мастерская в 80 метрах от храма, которая точно соответствовала размеру храма. ",
        position: new THREE.Vector3(100, 30, -100),
        target: new THREE.Vector3(0, 0, 0),
        textPosition: 'bottom'
    },
    {
        title: "Техника исполнения",
        text: "Она была изготовлена из золота, дерева и слоновой кости, в так называемой хрисоэлефантинной технике. Мраморный храм Зевса превосходил по размерам все существовавшие на тот момент храмы.",
        position: new THREE.Vector3(60, 40, -5),
        target: new THREE.Vector3(50, 30, 0),
        textPosition: 'top'
    }
    ,
    {
        title: "Строение, состав, своеобразие",
        text: "Тело Зевса было выполнено из слоновой кости, имитирующей человеческую кожу, а одежда и аксессуары из золотых пластин. В левой руке Зевс держал инкрустированный драгоценными камнями скипетр с орлом, а в правой статуэтку Ники, богини победы.",
        position: new THREE.Vector3(10, 10, 0),
        target: new THREE.Vector3(0, 10, 0),
        textPosition: 'top'
    }
    ,
    {
        title: "Впечетление",
        text: "Мне, как и моим товарищам понравилась статуя, а именно чувство величия которое она вызывает",
        position: new THREE.Vector3(-65, 10, 0),
        target: new THREE.Vector3(-55, 10, 0),
        textPosition: 'top'
    }
    ,
    {
        title: "Культурная функция",
        text: "Высота всей статуи вместе с пьедесталом составляла, по разным данным, от 12 до 17 метров. Создавалось впечатление, «что если бы он (Зевс) захотел бы встать с трона, то снёс бы крышу». Глаза Зевса были размером с кулак взрослого человека. ",
        position: new THREE.Vector3(150, 1, 0),
        target: new THREE.Vector3(0, 10, 0),
        textPosition: 'top'
    }
    ,
    {
        title: "Духовный смысл",
        text: "Статуя Зевса в Олимпии украшала храм и служила важным религиозным объектом, символируя могущество и величе Зевса, эта грандиозная работа стала символом мощи, мудрости и единства греческих полисов.",
        position: new THREE.Vector3(60, 30, 0),
        target: new THREE.Vector3(50, 30, 0),
        textPosition: 'top'
    }
    ,
    {
        title: "Спасибо за внимание",
        text: "",
        position: new THREE.Vector3(-65, 10, 0),
        target: new THREE.Vector3(-55, 10, 0),
        textPosition: 'top'
    }
];

function canvasRender(canvas: HTMLCanvasElement, overlay: HTMLDivElement, setSlide: React.Dispatch<React.SetStateAction<number>>) {
    const scene = new THREE.Scene();

    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    let cameraAnimation: {
        startPosition: THREE.Vector3;
        targetPosition: THREE.Vector3;
        startQuaternion: THREE.Quaternion;
        targetQuaternion: THREE.Quaternion;
        startTime: number;
        duration: number;
    } | null = null;

    let currentSlideIndex = 0; // Добавляем переменную для отслеживания текущего слайда

    renderer.toneMapping = THREE.NoToneMapping;
    renderer.toneMappingExposure = 0.6;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();

    const camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);

    // Инициализируем камеру для первого слайда
    camera.position.copy(slides[0].position);
    camera.lookAt(slides[0].target);

    const controls = new OrbitControls(camera, canvas);
    controls.enabled = false;
    controls.target.copy(slides[0].target); // Устанавливаем target для controls

    const directionalLight = new THREE.DirectionalLight(0xffffff, 5);
    directionalLight.position.set(50, 100, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 8192;
    directionalLight.shadow.mapSize.height = 8192;
    directionalLight.shadow.camera.near = 0.1;
    directionalLight.shadow.camera.far = 2000;
    directionalLight.shadow.camera.left = -500;
    directionalLight.shadow.camera.right = 500;
    directionalLight.shadow.camera.top = 500;
    directionalLight.shadow.camera.bottom = -500;
    directionalLight.shadow.radius = 2;
    directionalLight.shadow.bias = -0.002;
    scene.add(directionalLight);

    const spotLight = new THREE.PointLight(0xffffff, 1000, 100);
    spotLight.position.set(0, 25, 0);
    spotLight.castShadow = true;
    scene.add(spotLight)

    const spotLight2 = new THREE.PointLight(0xffffff, 100, 100);
    spotLight2.position.set(-60, 10, 0);
    scene.add(spotLight2)


    const ambientLight = new THREE.AmbientLight(0x404040, 0.05);
    scene.add(ambientLight);

    function animateToSlide(slideIndex: number) {
        const slide = slides[slideIndex];
        currentSlideIndex = slideIndex; // Обновляем текущий слайд

        const tempCamera = new THREE.PerspectiveCamera();
        tempCamera.position.copy(slide.position);
        tempCamera.lookAt(slide.target);

        cameraAnimation = {
            startPosition: camera.position.clone(),
            targetPosition: slide.position,
            startQuaternion: camera.quaternion.clone(),
            targetQuaternion: tempCamera.quaternion.clone(),
            startTime: performance.now(),
            duration: 1000
        };

        // Также обновляем target контролов
        controls.target.copy(slide.target);
    }

    window.addEventListener("keydown", ev => {
        if (!controls.enabled) {
            if (ev.key == "ArrowRight") {
                setSlide(prevState => {
                    if (slides.length - 1 > prevState) {
                        animateToSlide(prevState + 1)
                        return prevState + 1
                    }
                    return prevState;
                })
            }
            if (ev.key == "ArrowLeft") {
                setSlide(prevState => {
                    if (prevState > 0) {
                        animateToSlide(prevState - 1)
                        return prevState - 1
                    }
                    return prevState;
                })
            }
        }
        if (ev.key == "o"){
            controls.enabled = !controls.enabled;
            if (!controls.enabled){
                // Вместо reset() возвращаем камеру к текущему слайду
                animateToSlide(currentSlideIndex);
                overlay.style.display = "flex";
            } else {
                overlay.style.display = "none";
            }
        }
    })

    const loader = new GLTFLoader();
    loader.load(
        "pateon.gltf",
        (gltf) => {
            gltf.scene.traverse((child) => {
                if (child instanceof THREE.Mesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                    if (child.material) {
                        child.material.metalness = 0.05;
                        child.material.roughness = 0.95;
                        if (child.material instanceof THREE.MeshStandardMaterial) {
                            child.material.envMapIntensity = 0.1;
                        }
                    }
                }
            });
            scene.add(gltf.scene);

            const planeGeometry = new THREE.PlaneGeometry(200, 200);
            const planeMaterial = new THREE.MeshStandardMaterial({
                color: 0x111111,
                roughness: 0.9,
                metalness: 0.05
            });
            const plane = new THREE.Mesh(planeGeometry, planeMaterial);
            plane.rotation.x = -Math.PI / 2;
            plane.position.y = -10;
            plane.receiveShadow = true;
            scene.add(plane);
        },
        (xhr) => {
            console.log((xhr.loaded / xhr.total * 100) + "% loaded");
        },
        (error) => {
            console.error("An error occurred while loading the model", error);
        }
    );

    new EXRLoader().load('qwantani_noon_puresky_2k.exr', (texture) => {
        const envMap = pmremGenerator.fromEquirectangular(texture).texture;
        scene.environment = envMap;
        scene.background = envMap;
        scene.environmentIntensity = 0.2;
    });

    function onResize() {
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
        camera.aspect = canvas.clientWidth / canvas.clientHeight;
        camera.updateProjectionMatrix();
    }

    onResize();
    window.addEventListener('resize', onResize);

    function animate(time: number) {
        requestAnimationFrame(animate);

        // Обновляем controls только если они включены
        if (controls.enabled) {
            controls.update();
        }

        if (cameraAnimation) {
            const elapsed = time - cameraAnimation.startTime;
            const progress = Math.min(elapsed / cameraAnimation.duration, 1);

            const smoothProgress = progress < 0.5
                ? 2 * progress * progress
                : -1 + (4 - 2 * progress) * progress;

            camera.position.lerpVectors(
                cameraAnimation.startPosition,
                cameraAnimation.targetPosition,
                smoothProgress
            );

            camera.quaternion.slerpQuaternions(
                cameraAnimation.startQuaternion,
                cameraAnimation.targetQuaternion,
                smoothProgress
            );

            if (progress >= 1) {
                cameraAnimation = null;
            }
        }

        renderer.render(scene, camera);
    }

    animate(performance.now());

    return () => {
        window.removeEventListener('resize', onResize);
        renderer.dispose();
        pmremGenerator.dispose();
    };
}

function App() {
    const canvas = useRef<HTMLCanvasElement>(null);
    const overlay = useRef<HTMLDivElement>(null);
    const first = useRef(false);

    const [slide, setSlide] = useState<number>(0)
    useEffect(() => {
        if (!canvas.current) return;
        if (!overlay.current) return;
        if (first.current) return;
        first.current = true;
        return canvasRender(canvas.current, overlay.current, setSlide);
    }, []);

    return (
        <>
            <div className="overlay" ref={overlay}>
                <div className="glass-card center" style={{maxWidth: "50%"}}>
                    <div className=""><h1>{slides[slide].title}</h1></div>
                    {slides[slide].text && <div className="glass-card"><h2>{slides[slide].text}</h2></div>}
                </div>
            </div>
            <canvas ref={canvas} className="canvas" style={{width: '100vw', height: '100vh'}}/>
        </>
    )
}

export default App;