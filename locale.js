'use strict';

// English is also present in the HTML, before the scripts and images load.
let uiLang='en';
(()=>{
 const strings=[
  ["More photos","看看更多图片","もっと見る","Ver más fotos"],
  ["Random photo","随机一张","ランダム","Foto al azar"],
  ["Drop a panorama or a Poly Haven image here","拖动全景图或 Poly Haven 图片到此处","パノラマや Poly Haven の写真をここにドロップ","Suelta aquí una panorámica o foto de Poly Haven"],
  ["Five-Zone Projection","五区投影","五帯投影","Proyección de cinco zonas"],
  ["Explore the world map and 360° photos in four views. Adjust the projection, add grid lines and place names, then export a high-resolution image.","用五区投影展开世界地图和全景照片，在展开图、地球仪和环视之间切换，调整轮廓与图层，导出高清画面。","世界地図や360°写真を4つの視点で楽しめます。投影の形や経緯線、地名の表示を調整して高解像度で保存できます。","Explora el mapa del mundo y fotos de 360° en cuatro vistas. Ajusta la proyección, añade la cuadrícula y los nombres geográficos y exporta una imagen de alta resolución."],
  ["Interface language","界面语言","表示言語","Idioma de la interfaz"],
  ["View mode","查看模式","表示モード","Modo de vista"],
  ["Five zones","五区展开","五帯展開","Cinco zonas"],
  ["Globe","地球仪","地球儀","Globo"],
  ["Look around","环视","見回す","Explorar"],
  ["Original","原图","原画","Original"],
  ["Quick start and keyboard shortcuts","上手指南与快捷键","使い方とショートカット","Guía rápida y atajos de teclado"],
  ["View the guide and keyboard shortcuts","查看上手指南与快捷键","使い方とショートカットを見る","Ver la guía y los atajos"],
  ["Quick start","上手指南","使い方","Guía rápida"],
  ["Import a panorama","导入全景照片","パノラマを読み込む","Importar una panorámica"],
  ["Choose a 2:1 panorama","选择一张 2:1 全景照片","縦横比が横2対縦1のパノラマを選択","Elegir una panorámica 2:1"],
  ["Import","导入","読み込み","Importar"],
  ["Export image","导出图片","画像を書き出す","Exportar imagen"],
  ["Export","导出","書き出し","Exportar"],
  ["Panorama viewer","全景查看器","パノラマビューア","Visor de panorámicas"],
  ["View scene details and source","查看场景信息与出处","シーンの詳細と出典を見る","Ver detalles y fuente de la escena"],
  ["World map","世界地图","世界地図","Mapamundi"],
  ["Add to favorites","收藏场景","お気に入りに追加","Añadir a favoritos"],
  ["Load the HD panorama. This may use tens of megabytes of data.","载入高清全景，可能使用数十 MB 流量","高画質で読み込みます。通信量が数十MBになることがあります。","Cargar la panorámica en alta definición. Puede consumir decenas de MB."],
  ["HD","高清","高画質","HD"],
  ["Focus mode","沉浸模式","集中モード","Modo inmersivo"],
  ["Focus mode (F)","沉浸模式 (F)","集中モード (F)","Modo inmersivo (F)"],
  ["Five-zone projection canvas","五区投影画面","五帯投影の表示画面","Lienzo de proyección de cinco zonas"],
  ["Loading panorama…","正在载入全景…","パノラマを読み込んでいます…","Cargando panorámica…"],
  ["Cancel loading","取消载入","読み込みを中止","Cancelar carga"],
  ["Retry","重试","再試行","Reintentar"],
  ["Choose another","换一张","別の写真を選ぶ","Elegir otra"],
  ["Load the full image from the source. This may use tens of megabytes of data.","会从原图服务器载入完整照片，可能使用数十 MB 流量","配布元から元画像を読み込みます。通信量が数十MBになることがあります。","Cargar la imagen original desde su fuente. Puede consumir decenas de MB."],
  ["Load HD original","载入高清原图","高画質の元画像を読み込む","Cargar original en HD"],
  ["Dismiss message","关闭提示","メッセージを閉じる","Cerrar aviso"],
  ["Auto-rotate","自动旋转","自動回転","Giro automático"],
  ["Auto-rotate (Space)","自动旋转 (空格)","自動回転（スペース）","Giro automático (Espacio)"],
  ["Reset view","重置视角","視点を戻す","Restablecer vista"],
  ["Reset view (R)","重置视角 (R)","視点を戻す (R)","Restablecer vista (R)"],
  ["Reset","回正","正面へ","Centrar"],
  ["Zoom out","缩小","縮小","Alejar"],
  ["Zoom in","放大","拡大","Acercar"],
  ["Back to five zones","返回展开图","展開図に戻る","Volver a las cinco zonas"],
  ["Drag to rotate · Scroll to zoom","拖动旋转 · 滚轮缩放","ドラッグで回転・スクロールでズーム","Arrastra para girar · Rueda para ampliar"],
  ["Tilt 0°","俯仰 0°","傾き 0°","Inclinación 0°"],
  ["Show this step","演示这一步","操作例を見る","Mostrar este paso"],
  ["End practice and restore the view","退出练习并还原视角","練習を終了して視点を戻す","Terminar la práctica y restaurar la vista"],
  ["Drop to import a panorama","松开以导入全景照片","ここにドロップして読み込む","Suelta para importar la panorámica"],
  ["Use a full 360° panorama with a 2:1 aspect ratio","支持宽高比为 2:1 的完整全景图","横2対縦1の360°パノラマに対応しています","Usa una panorámica completa de 360° con proporción 2:1"],
  ["Online panorama gallery","在线全景图库","オンラインのパノラマギャラリー","Galería de panorámicas en línea"],
  ["Online gallery","在线图库","オンラインギャラリー","Galería en línea"],
  ["Visit the free Poly Haven gallery","前往 Poly Haven 免费全景图库","Poly Haven の無料ギャラリーに移動","Visitar la galería gratuita de Poly Haven"],
  ["Browse gallery","浏览图库","ギャラリーを見る","Ver galería"],
  ["Projection settings","投影设置","投影設定","Ajustes de proyección"],
  ["More options","更多设置","その他の設定","Más opciones"],
  ["Shape","投影外形","投影の形","Forma"],
  ["Round","圆润","楕円","Redonda"],
  ["Blend","过渡","中間","Mixta"],
  ["Rectangle","矩形","長方形","Rectángulo"],
  ["Shape from round to rectangular","外形从圆润到矩形","楕円から長方形まで形を調整","Ajustar la forma de redonda a rectangular"],
  ["Layers","显示图层","レイヤー","Capas"],
  ["Zone lines","五区线","境界線","Líneas de zona"],
  ["Graticule","经纬网","経緯線","Retícula"],
  ["Place names","地名","地名","Topónimos"],
  ["Grid only","纯网格","グリッドのみ","Solo retícula"],
  ["Jump to","快速定位","視点の移動","Ir a"],
  ["North Pole","北极","北極","Polo norte"],
  ["Equator","赤道","赤道","Ecuador"],
  ["South Pole","南极","南極","Polo sur"],
  ["Far side","背面","裏側","Lado opuesto"],
  ["Center this meridian","将此经线居中","この経線を中央に","Centrar este meridiano"],
  ["Original size","原图尺寸","元のサイズ","Tamaño original"],
  ["Look around here","进入环视","ここから見回す","Explorar desde aquí"],
  ["Restore defaults","恢复默认设置","初期設定に戻す","Restaurar ajustes"],
  ["Scene library","场景库","シーンライブラリ","Biblioteca de escenas"],
  ["My scenes","我的场景","マイシーン","Mis escenas"],
  ["Filter scenes","筛选场景","シーンを絞り込む","Filtrar escenas"],
  ["Previous scene","上一个场景","前のシーン","Escena anterior"],
  ["Next scene","下一个场景","次のシーン","Escena siguiente"],
  ["View all scenes","查看全部场景","すべてのシーンを表示","Ver todas las escenas"],
  ["Browse and search my scenes","查看和搜索我的场景","マイシーンを閲覧・検索","Ver y buscar mis escenas"],
  ["View all","查看全部","すべて見る","Ver todas"],
  ["Other scenes","其他场景","その他のシーン","Otras escenas"],
  ["Close scene library","关闭场景库","ライブラリを閉じる","Cerrar biblioteca"],
  ["Filter all scenes","筛选全部场景","すべてのシーンを絞り込む","Filtrar todas las escenas"],
  ["Search scenes","搜索场景","シーンを検索","Buscar escenas"],
  ["Search the online gallery","去在线图库搜索","オンラインギャラリーで検索","Buscar en la galería en línea"],
  ["Open the Poly Haven gallery","打开 Poly Haven 全景图库","Poly Haven のギャラリーを開く","Abrir galería de Poly Haven"],
  ["View the asset license","查看素材许可","素材のライセンスを確認","Ver licencia del recurso"],
  ["Close online gallery","关闭在线图库","オンラインギャラリーを閉じる","Cerrar galería en línea"],
  ["Search “sunset” or paste a Poly Haven link","搜「海边日落」或粘贴 Poly Haven 链接","「夕日」で検索、または Poly Haven のリンクを貼り付け","Busca «atardecer» o pega un enlace de Poly Haven"],
  ["Search panoramas or paste a Poly Haven link","搜索全景或粘贴 Poly Haven 作品链接","パノラマを検索、または Poly Haven のリンクを貼り付け","Buscar panorámicas o pegar un enlace de Poly Haven"],
  ["Load","载入","読み込む","Cargar"],
  ["Online gallery categories","在线图库分类","オンラインギャラリーの分類","Categorías de la galería en línea"],
  ["Clear search and filters","清空搜索和筛选","検索と絞り込みを解除","Borrar búsqueda y filtros"],
  ["Load more","加载更多","さらに表示","Cargar más"],
  ["Some images couldn’t load. Check your connection.","部分图片未能加载，请检查网络连接。","一部の画像を読み込めません。接続を確認してください。","No se pudieron cargar algunas imágenes. Comprueba la conexión."],
  ["Close scene details","关闭场景信息","シーンの詳細を閉じる","Cerrar detalles"],
  ["Panorama before projection","投影前的全景图","投影前のパノラマ","Panorámica antes de la proyección"],
  ["View source","查看原作","配布元を見る","Ver original"],
  ["Copy source link","复制作品链接","出典リンクをコピー","Copiar enlace"],
  ["Copy this source link","复制此作品链接","この出典リンクをコピー","Copiar este enlace"],
  ["Close settings","关闭设置","設定を閉じる","Cerrar ajustes"],
  ["Quick start and image credits","上手指南与图像来源","使い方と画像の出典","Guía rápida y créditos"],
  ["Close quick start","关闭上手指南","使い方を閉じる","Cerrar guía"],
  ["Try dragging and looking around","试试拖动与环视","ドラッグと見回しを試す","Practica cómo girar y explorar"],
  ["Practice with this scene. Your view resets when you finish.","用当前场景练习，结束后自动还原视角。","今のシーンで練習できます。終了後に元の視点に戻ります。","Practica con esta escena. Al terminar volverás a la vista anterior."],
  ["Start practice","开始练习","練習を始める","Empezar práctica"],
  ["Choose a scene","选个场景","シーンを選ぶ","Elige una escena"],
  ["Select a thumbnail in My scenes or ","点「我的场景」中的缩略图，也可以","マイシーンで画像を選ぶか、","Elige una imagen en Mis escenas o "],
  ["browse the online gallery","浏览在线图库","オンラインギャラリーを見る","abre la galería en línea"],
  [". The world map stays on the far left.","。最左边的世界地图随时可点。","を押します。世界地図はいつでも左端にあります。",". El mapa del mundo siempre está a la izquierda."],
  ["Explore the scene","环顾四周","周囲を見渡す","Recorre la escena"],
  ["Drag to rotate. Double-click a spot to look around, then double-click again to unfold the view. Scroll or pinch to zoom.","拖动画面改变方向，双击想看的地方进入环视，再双击回到展开图。滚轮或双指可以缩放。","ドラッグで回転し、見たい場所をダブルクリックすると周囲を見回せます。再度ダブルクリックすると展開図に戻ります。スクロールやピンチで拡大・縮小できます。","Arrastra para girar. Haz doble clic en un punto para explorar y repite para desplegar la imagen. Usa la rueda o dos dedos para cambiar el zoom."],
  ["Save your view","保存画面","画面を保存する","Guarda la vista"],
  ["Use Hide labels to remove lines and place names. Select Export to preview and save. Look around preserves your current viewing angle.","用「隐藏标注」去掉辅助线和地名。点「导出」预览并保存，环视会保留当前视角。","「ラベルを隠す」で補助線や地名を消し、「書き出し」でプレビューして保存します。「見回す」では今の視点で保存されます。","Pulsa Ocultar etiquetas para quitar líneas y topónimos. Elige Exportar para previsualizar y guardar. Explorar conserva el ángulo actual."],
  ["How do the four views differ?","四种视图有什么区别？","4つの表示モードの違いは？","¿En qué se diferencian las cuatro vistas?"],
  ["See every direction in one image, including directly above and below. Start with Round, choose Blend or Rectangle, or drag the slider to fine-tune the outline.","在同一张图里看见四周、头顶和脚下。默认选用「圆润」，也可以选「过渡」「矩形」或拖动滑块微调。","頭上から足元まで全方向を1枚に展開します。初期設定は「楕円」です。「中間」「長方形」を選ぶか、スライダーで微調整できます。","Ves todas las direcciones en una imagen, incluso arriba y abajo. La forma inicial es Redonda. Elige Mixta o Rectángulo o ajusta el contorno con el deslizador."],
  ["View Earth from the outside. Available with the world map.","从球外看世界。选择世界地图后就能使用。","地球を外から眺めます。世界地図を選ぶと使えます。","Observa la Tierra desde fuera. Disponible con el mapa del mundo."],
  ["Look out from the center of the sphere. Drag up to look overhead or down to see the ground.","站在球心看四周。向上拖看头顶，向下拖看脚下。","球の中心から周囲を見回します。上にドラッグすると頭上、下にドラッグすると足元が見えます。","Mira desde el centro de la esfera. Arrastra hacia arriba para ver el cielo o hacia abajo para ver el suelo."],
  ["Inspect the entire 2:1 panorama and check its dimensions.","查看完整的 2:1 全景照片，确认尺寸和细节。","横2対縦1のパノラマ全体を表示し、サイズや細部を確認できます。","Examina la panorámica 2:1 completa y comprueba sus dimensiones."],
  ["Scroll up or press + to move from Five zones into Look around. Scroll back to unfold the image. On a phone, turn to landscape or tap the full-screen icon to enter focus mode. Tap the image to hide the controls.","鼠标向上滚动或点加号，展开图会从中心逐步收合进入环视。反向滚动可以展开。手机横屏或点全屏图标会进入沉浸模式，轻点画面可隐藏工具栏。","上にスクロールするか＋を押すと展開図の中央から見回しに移ります。逆にスクロールすると展開します。スマホを横向きにするか全画面アイコンを押すと集中モードになり、画面をタップするとツールを隠せます。","Gira la rueda hacia arriba o pulsa + para pasar de Cinco zonas a Explorar. Gira al revés para desplegar la imagen. En el móvil, gira a horizontal o toca el icono de pantalla completa para activar el modo inmersivo. Toca la imagen para ocultar los controles."],
  ["What do the grid and zone lines show?","怎么看五区线、经纬网和纯网格？","境界線と経緯線の見方は？","¿Qué indican la retícula y las líneas de zona?"],
  ["Gold lines divide the image into five zones. The white graticule rotates with the sphere. Turn on Grid only to study the projection, then turn it off to bring back the image.","金线将画面从上到下分成五区。白色经纬网会随着球面一起转动。「纯网格」会暂时隐藏底图，方便观察投影结构。再点一次就能恢复照片。","金色の線が画面を5つに区切ります。白い経緯線は球と一緒に回転します。「グリッドのみ」で投影の構造を確認し、もう一度押すと写真に戻ります。","Las líneas doradas dividen la imagen en cinco zonas. La retícula blanca gira con la esfera. Activa Solo retícula para observar la proyección y desactívala para recuperar la imagen."],
  ["When a meridian meets the seam at the back, both edges light up. On the sphere, these two edges form a single meridian.","当一条经线与展开图背面的切缝重合时，左右外沿会同时亮起。把展开图卷回球面，这两条白边就合成一条经线。","経線が裏側の切れ目に重なると左右の縁が同時に光ります。球面に戻すとこの2本は1本の経線になります。","Cuando un meridiano coincide con la unión posterior, se iluminan ambos bordes. En la esfera son un mismo meridiano."],
  ["The horizon snaps more gently as you zoom in. Press R to reset the view. Restore defaults resets all settings for the current mode.","放大后，画面在平视位置的吸附会减弱。按 R 回正，点「恢复默认设置」可重置当前模式。","拡大すると水平への吸着が弱まります。R で視点を戻し、初期設定で現在のモードをリセットできます。","Al ampliar, se suaviza el ajuste al horizonte. Pulsa R para centrar la vista. Restablecer los valores predeterminados reinicia el modo actual."],
  ["How do I find, save or import a panorama?","如何选用、收藏或导入全景照片？","パノラマの検索、登録、読み込み方法は？","¿Cómo busco, guardo o importo panorámicas?"],
  ["Choose More photos on the map, then select a panorama. You can drag a thumbnail to the top of the gallery or drop a Poly Haven image link onto the viewer. Random photo opens another scene.","在世界地图下方点「看看更多图片」，点任一照片即可打开。也可以把缩略图拖到图库顶部，或把 Poly Haven 图片链接拖到画面上。点「随机一张」可换图。","地図の「もっと見る」から写真を選択します。サムネイルを上部へドラッグするか、Poly Haven の画像リンクを画面にドロップできます。「ランダム」で切り替えます。","Pulsa Ver más fotos y elige una panorámica. Arrastra una miniatura a la parte superior o suelta un enlace de Poly Haven en el visor. Foto al azar abre otra escena."],

  ["Select the star to save a favorite. Select the scene name to view the source or copy its link. Your browser remembers favorites and links to the last 12 online photos. Some images need a connection to reopen.","点下方的星标即可收藏。点画面左上角的场景名可查看原作、复制链接。浏览器会保留收藏和最近查看的 12 张在线照片的链接。部分图片再次查看时需要联网。","星マークでお気に入りに追加します。シーン名を押すと出典を開いたりリンクをコピーしたりできます。お気に入りと最近のオンライン写真12枚のリンクはブラウザに保存されます。再表示に通信が必要な写真もあります。","Pulsa la estrella para añadir a favoritos. Pulsa el nombre para ver la fuente o copiar el enlace. El navegador recuerda los favoritos y los enlaces de las últimas 12 fotos en línea. Algunas necesitan conexión para volver a abrirse."],
  ["Choose, drop or paste a 2:1 panorama, such as 4096 × 2048 pixels. Imported photos stay on this device. Only the last one is kept until you refresh the page. In the single-file edition, use the built-in collection offline.","选择、拖入或粘贴 2:1 的全景图，例如 4096 × 2048 像素。导入的照片只在本机处理，保留最近一张，刷新后清除。单文件版断网时可在图库中选择「内置」。","4096 × 2048など横2対縦1の画像を選択、ドロップ、または貼り付けてください。写真は端末内だけで処理し、最後の1枚を再読み込みまで保持します。単一ファイル版では内蔵の写真をオフラインで利用できます。","Elige, arrastra o pega una panorámica 2:1, por ejemplo de 4096 × 2048 píxeles. Las fotos se procesan en este dispositivo. Solo se conserva la última hasta que recargues la página. En la edición de archivo único puedes usar la colección incluida sin conexión."],
  ["How do I export a sharper image?","怎样导出更清晰的图片？","高画質で書き出すには？","¿Cómo exporto con más detalle?"],
  ["Select HD for a more detailed online photo. This can use tens of megabytes. Exports measure 3840 pixels on the long edge. Five zones saves a PNG with a transparent background. Other views save a JPEG.","在线照片可点「高清」载入细节更丰富的版本，可能需要数十 MB 流量。导出图的长边为 3840 像素。五区展开保存为 PNG，轮廓之外透明。地球仪、环视和原图保存为 JPEG。","オンライン写真は「高画質」で細部まで読み込めます。通信量が数十MBになることがあります。書き出しは長辺3840ピクセルで、五帯展開は背景が透明なPNG、ほかはJPEGになります。","Pulsa HD para cargar una foto en línea con más detalle. Puede consumir decenas de MB. La exportación mide 3840 píxeles en su lado largo. Cinco zonas genera un PNG con fondo transparente. Las otras vistas generan un JPEG."],
  ["Keyboard shortcuts","键盘快捷键","キーボードショートカット","Atajos de teclado"],
  ["Start or pause rotation","自动旋转或暂停","自動回転の開始・停止","Iniciar o pausar el giro"],
  ["Space","空格","スペース","Espacio"],
  ["Show or hide labels","隐藏或显示标注","注釈の表示・非表示","Mostrar u ocultar etiquetas"],
  ["Previous or next scene","上一个或下一个场景","前後のシーン","Escena anterior o siguiente"],
  ["Zoom in or out","放大或缩小","拡大・縮小","Acercar o alejar"],
  ["Exit practice or focus mode","退出练习或沉浸模式","練習・集中モードを終了","Salir de la práctica o del modo inmersivo"],
  ["Image credits","图像来源","画像の出典","Créditos de imágenes"],
  ["Load the HD panorama?","载入高清全景？","高画質のパノラマを読み込みますか？","¿Cargar la panorámica en HD?"],
  ["Close data usage notice","关闭流量提示","通信量のお知らせを閉じる","Cerrar aviso de datos"],
  ["The original image may use tens of megabytes. Wi-Fi is recommended. You’ll see this notice once per session.","高清原图可能使用数十 MB 流量，建议连接无线网络。本次使用期间只提醒一次。","元画像の読み込みには数十MBかかることがあります。Wi-Fiを推奨します。このお知らせは今回の利用中に1度だけ表示します。","La imagen original puede consumir decenas de MB. Se recomienda usar wifi. Este aviso solo aparece una vez por sesión."],
  ["Not now","暂不载入","今はしない","Ahora no"],
  ["Continue","继续载入","続ける","Continuar"],
  ["Close export","关闭导出","書き出しを閉じる","Cerrar exportación"],
  ["Export preview","导出预览","書き出しプレビュー","Vista previa de exportación"],
  ["This preview uses a smaller image. HD adds detail and may use tens of megabytes of data.","当前使用预览图。高清版细节更清晰，可能使用数十 MB 流量。","プレビュー用の画像を使用中です。高画質版は細部が鮮明になり、通信量が数十MBになることがあります。","Esta vista usa una imagen reducida. La versión HD ofrece más detalle y puede consumir decenas de MB."],
  ["Export in HD","用高清版导出","高画質で書き出す","Exportar en HD"],
  ["Download image","下载图片","画像をダウンロード","Descargar imagen"],
  ["Share or save","分享或存储","共有・保存","Compartir o guardar"],
  ["You can also press and hold the preview to save it to Photos.","也可以长按预览图，存入相册。","プレビューを長押しして写真に保存することもできます。","También puedes mantener pulsada la vista previa para guardarla en Fotos."],
  ["Language","语言","言語","Idioma"],
  ["Share anonymous usage counts","允许匿名使用统计","匿名の利用統計を共有","Compartir estadísticas anónimas"],
  ["Counts visits, controls, languages and public scene activity. Viewing time and interactions help rank public photos. The network gives an approximate country, state or region, and city. Analytics stores no IP addresses. For private photos we count only whether an import succeeded. Last-use dates stay in this browser. No photos, filenames or searches are sent.","统计访问、操作、语言和公开场景的使用情况。公开照片按观看时长和互动次数推荐。根据网络出口估算国家或地区、州省和城市，统计库不保存 IP 地址。私人照片只统计是否成功导入。本机记住最近使用日期。统计不上传照片、文件名或搜索词。","訪問、操作、言語、公開シーンの五区投影での表示時間を集計します。閲覧時間や操作回数を写真のおすすめに使います。接続元の国・地域、州・都道府県、市区を推定し、統計には IP アドレスを保存しません。個人の写真は読み込みの成否のみ集計します。最終利用日は端末に保存し、写真、ファイル名、検索語は送信しません。","Se cuentan visitas, controles, idiomas y tiempo de visualización de escenas públicas en Cinco zonas. Las recomendaciones usan el tiempo y las interacciones. La red permite estimar el país, la región y la ciudad. Las estadísticas no guardan direcciones IP. De las fotos personales solo se cuenta si la importación tuvo éxito. El navegador recuerda las fechas de último uso. No se envían fotos, nombres de archivo ni búsquedas."],
  ["Close languages","关闭语言选择","言語選択を閉じる","Cerrar idiomas"]
 ];
 const languages=['en','zh-CN','ja','es'],codes=['EN','中','JA','ES'];
 const key='five-zone.language';
 const picker=document.getElementById('language');
 const menu=document.getElementById('languageMenu');
 const choices=[...menu.querySelectorAll('[data-lang]')];
 const wrapper=picker.parentElement;
 const dictionary=new Map(strings.map(row=>[row[0].trim(),row]));
 const bindings=[];
 // Bind the original text nodes once. Icons added later, filenames and
 // user-supplied search terms must never be replaced during a switch.
 const walker=document.createTreeWalker(document,NodeFilter.SHOW_TEXT);
 for(let node=walker.nextNode();node;node=walker.nextNode()){
  if(node.parentElement?.matches('script,style,option'))continue;
  const row=dictionary.get(node.data.trim());
  if(row)bindings.push(index=>{if(node.isConnected)node.data=row[index]});
 }
 for(const attr of ['title','aria-label','placeholder','alt','content']){
  for(const el of document.querySelectorAll('['+attr+']')){
   const row=dictionary.get(el.getAttribute(attr));
   if(row)bindings.push(index=>el.setAttribute(attr,row[index]));
  }
 }
 function render(lang){
  const index=languages.indexOf(lang);
  if(index===-1)return;
  uiLang=lang;
  document.documentElement.lang=lang;
  for(const option of choices)option.setAttribute('aria-pressed',option.dataset.lang===lang);
  picker.setAttribute('aria-label',picker.title+' · '+choices[index].textContent);
  document.getElementById('langCode').textContent=codes[index];
  for(const apply of bindings)apply(index);
 }
 let saved;
 try{saved=localStorage.getItem(key)}catch{}
 const query=new URL(location.href).searchParams.get('lang');
 const initial=query==='zh'?'zh-CN':query;
 render(languages.includes(initial)?initial:languages.includes(saved)?saved:'en');
 let animation;
 const opened=()=>picker.getAttribute('aria-expanded')==='true';
 function position(){
  const r=picker.getBoundingClientRect();
  const mid=r.left+r.width/2;
  const left=Math.max(10,Math.min(mid-menu.offsetWidth/2,document.documentElement.clientWidth-menu.offsetWidth-10));
  menu.style.left=(left-r.left)+'px';
  menu.style.setProperty('--anchor',(mid-left)+'px');
 }
 function showLanguages(){
  animation?.cancel();
  menu.hidden=false;
  menu.inert=false;
  picker.setAttribute('aria-expanded','true');
  position();
  if(menu.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   animation=menu.animate([{opacity:0,transform:'translateY(-8px) scale(.86)'},{opacity:1,transform:'none'}],{duration:190,easing:'ease-out'});
  }
 }
 function collapse(restoreFocus=false){
  if(!opened())return;
  try{localStorage.setItem(key,uiLang)}catch{}
  picker.setAttribute('aria-expanded','false');
  menu.inert=true;
  if(restoreFocus)picker.focus({preventScroll:true});
  animation?.cancel();
  if(!menu.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){
   menu.hidden=true;
   return;
  }
  animation=menu.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.12)'}],{duration:230,easing:'cubic-bezier(.5,0,.38,1)'});
  animation.onfinish=()=>{if(!opened())menu.hidden=true};
  picker.animate([{boxShadow:'0 0 0 0 #ffca7800'},{boxShadow:'0 0 0 4px #ffca7838',offset:.42},{boxShadow:'0 0 0 7px #ffca7800'}],{delay:110,duration:440});
 }
 picker.onclick=()=>opened()?collapse(true):showLanguages();
 document.getElementById('languageClose').onclick=()=>collapse(true);
 for(const option of choices)option.onclick=()=>{
  render(option.dataset.lang);
  position();
  collapse(true);
  if(query!==null){
   const url=new URL(location.href);
   url.searchParams.set('lang',uiLang);
   try{history.replaceState(history.state,'',url.href)}catch{}
  }
  if(typeof refreshUiLanguage==='function')refreshUiLanguage();
 };
 window.addEventListener('resize',()=>{if(opened())position()});
 document.addEventListener('pointerdown',e=>{if(!wrapper.contains(e.target))collapse()},true);
 document.addEventListener('focusin',e=>{if(!wrapper.contains(e.target))collapse()});
 document.addEventListener('keydown',e=>{
  if(opened()&&e.key==='Escape'){
   e.preventDefault();e.stopImmediatePropagation();collapse(true);
  }else if(wrapper.contains(e.target)&&['ArrowUp','ArrowDown','Home','End'].includes(e.key)){
   e.preventDefault();e.stopImmediatePropagation();
   if(!opened())showLanguages();
   const i=choices.indexOf(e.target);
   const next=e.key==='Home'?0:e.key==='End'?choices.length-1:i<0?languages.indexOf(uiLang):(i+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length;
   choices[next].focus();
  }else if(wrapper.contains(e.target)&&e.key.startsWith('Arrow')){
   e.stopImmediatePropagation();
  }else if(opened()&&!['Tab','Shift','Enter',' '].includes(e.key))collapse();
 },true);
 if(!languages.includes(saved)&&!languages.includes(initial))showLanguages();
})();
