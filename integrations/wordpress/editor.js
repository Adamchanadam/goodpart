( ( { apiFetch, blockEditor, blocks, components, element, i18n } ) => {
	const { createElement: h, useEffect, useRef, useState } = element, { __, sprintf } = i18n;
	const { BlockControls, InspectorControls, useBlockProps } = blockEditor, { Button, Notice, PanelBody, Placeholder, RangeControl, SelectControl, Spinner, ToolbarButton, ToolbarGroup } = components;
	const API = '/goodpart/v1/films', PART = 900 * 1024;      // Small enough for any host's upload limit.
	const say = ( e ) => ( {
		goodpart_film: __( 'This is not a GoodPart film folder. Choose the folder that holds film.json.', 'goodpart' ),
		goodpart_missing: sprintf( __( 'The folder is not complete. This file is missing: %s', 'goodpart' ), e.message ),
		goodpart_file: sprintf( __( 'This file is damaged or is not part of a film: %s', 'goodpart' ), e.message ),
		goodpart_write: __( 'The site could not save the film. Check that wp-content/uploads can be written to and has space left.', 'goodpart' ),
		rest_forbidden: __( 'A film with this name is already on the site, and only an editor can replace it. Rename the folder and try again.', 'goodpart' ),
	} )[ e.code ] || __( 'The upload stopped. Check your connection and try again.', 'goodpart' );
	const slugOf = ( name ) => name.toLowerCase().replace( /[^a-z0-9]+/g, '-' ).replace( /^-+|-+$/g, '' ).slice( 0, 60 ) || 'film-' + [ ...name ].reduce( ( n, c ) => ( n * 31 + c.codePointAt( 0 ) ) >>> 0, 7 ).toString( 36 );      // The same folder always gets the same name.

	async function send( list, films, tell ) {
		const all = [ ...list ], at = all.filter( ( f ) => f.name === 'film.json' ).map( ( f ) => f.webkitRelativePath.slice( 0, -9 ) );
		if ( at.length !== 1 ) throw { code: 'goodpart_film' };
		const files = all.filter( ( f ) => f.webkitRelativePath === at[ 0 ] + f.name && /\.(json|mp4|webp)$/i.test( f.name ) ), slug = slugOf( at[ 0 ].split( '/' ).at( -2 ) );
		if ( films.some( ( f ) => f.slug === slug ) && ! window.confirm( __( 'A film with this name is already on the site. Replace it? Every post that shows it will change.', 'goodpart' ) ) ) return null;
		const total = files.reduce( ( n, f ) => n + f.size, 0 ); let done = 0; tell( 0 );
		for ( const f of files ) for ( let i = 0; i < f.size; i += PART ) {
			const body = new FormData(); body.append( 'name', f.name ); body.append( 'at', i ); body.append( 'part', f.slice( i, i + PART ), f.name );
			for ( let go = 0; ; go++ ) try { await apiFetch( { path: `${ API }/${ slug }/part`, method: 'POST', body } ); break; } catch ( e ) { if ( go === 2 || /^goodpart_file|^rest_/.test( e.code ) ) throw e; await new Promise( ( r ) => setTimeout( r, 1500 ) ); }
			done += Math.min( PART, f.size - i ); tell( Math.round( done / total * 100 ) );
		}
		return apiFetch( { path: `${ API }/${ slug }`, method: 'POST' } );
	}

	function Edit( { attributes: { film, panels, theme }, setAttributes, clientId } ) {
		const [ films, setFilms ] = useState( null ), [ pct, setPct ] = useState( null ), [ error, setError ] = useState( '' ), input = useRef(), props = useBlockProps();
		const load = () => apiFetch( { path: API } ).then( setFilms, () => setFilms( [] ) ); useEffect( () => { load(); }, [] );
		const mine = films?.find( ( f ) => f.slug === film );
		const pick = async ( e ) => {
			const list = [ ...e.target.files ]; e.target.value = ''; if ( ! list.length ) return; setError( '' );
			try { const made = await send( list, films || [], setPct ); if ( made ) { await load(); setAttributes( { film: made.slug, panels: undefined } ); } } catch ( x ) { setError( say( x ) ); }
			setPct( null );
		};
		const drop = async () => {
			if ( ! window.confirm( __( 'Delete this film from the site? Posts that show it will show nothing in its place.', 'goodpart' ) ) ) return;
			try { await apiFetch( { path: `${ API }/${ film }`, method: 'DELETE' } ); setAttributes( { film: '' } ); await load(); } catch ( x ) { setError( say( x ) ); }
		};
		if ( ! films ) return h( 'div', props, h( Placeholder, { icon: 'video-alt3', label: 'GoodPart' }, h( Spinner ) ) );
		if ( mine ) return h( 'div', props,
			h( BlockControls, null, h( ToolbarGroup, null, h( ToolbarButton, { onClick: () => setAttributes( { film: '' } ) }, __( 'Change film', 'goodpart' ) ) ) ),
			h( InspectorControls, null, h( PanelBody, { title: mine.title }, 
				h( RangeControl, { label: __( 'Scenes', 'goodpart' ), value: Math.min( panels || mine.panels, mine.panels ), min: 1, max: mine.panels, onChange: ( n ) => setAttributes( { panels: n >= mine.panels ? undefined : n } ), __next40pxDefaultSize: true, __nextHasNoMarginBottom: true } ),
				h( SelectControl, { label: __( 'Look', 'goodpart' ), value: theme, options: [ [ '', __( 'Matches your site', 'goodpart' ) ], [ 'gallery', __( 'Gallery', 'goodpart' ) ], [ 'cinema', __( 'Cinema', 'goodpart' ) ], [ 'soft', __( 'Soft', 'goodpart' ) ] ].map( ( [ value, label ] ) => ( { value, label } ) ), onChange: ( v ) => setAttributes( { theme: v } ), __next40pxDefaultSize: true, __nextHasNoMarginBottom: true } ),
				h( 'p', { style: { margin: '12px 0' } }, __( 'Open the preview to try it.', 'goodpart' ) ), h( Button, { variant: 'secondary', isDestructive: true, onClick: drop }, __( 'Delete from this site', 'goodpart' ) ) ) ),
			error && h( Notice, { status: 'error', isDismissible: false }, error ),
			h( 'div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 } }, mine.pictures.map( ( src ) => h( 'img', { key: src, src, alt: '', style: { display: 'block', width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 4 } } ) ) ),
			h( 'p', { style: { margin: '8px 0 0', fontSize: '.85em', opacity: .75 } }, mine.title ) );
		return h( 'div', props, h( Placeholder, { icon: 'video-alt3', label: 'GoodPart', instructions: film ? __( 'This film is no longer on the site. Choose another one.', 'goodpart' ) : __( 'Choose the folder your AI made for the film. The upload goes straight to your own site.', 'goodpart' ) },
			error && h( Notice, { status: 'error', isDismissible: false }, error ),
			pct !== null ? h( 'p', { role: 'status', style: { margin: 0, display: 'flex', alignItems: 'center' } }, h( Spinner ), sprintf( __( 'Uploading: %d%%. Keep this page open.', 'goodpart' ), pct ) )
				: h( 'div', { style: { display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'end', width: '100%' } },
					h( 'input', { ref: ( n ) => { input.current = n; n?.setAttribute( 'webkitdirectory', '' ); }, type: 'file', multiple: true, hidden: true, onChange: pick } ),
					h( Button, { variant: 'primary', __next40pxDefaultSize: true, onClick: () => input.current.click() }, __( 'Choose folder', 'goodpart' ) ),
					films.length > 0 && h( SelectControl, { label: __( 'Or a film on this site', 'goodpart' ), value: '', __next40pxDefaultSize: true, __nextHasNoMarginBottom: true, options: [ { label: '–', value: '' }, ...films.map( ( f ) => ( { label: f.title, value: f.slug } ) ) ], onChange: ( v ) => v && setAttributes( { film: v } ) } ) ) ) );
	}
	blocks.registerBlockType( 'goodpart/film', { edit: Edit, save: () => null } );
} )( window.wp );
