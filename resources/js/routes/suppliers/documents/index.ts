import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\SupplierDocumentController::store
 * @see app/Http/Controllers/SupplierDocumentController.php:19
 * @route '/suppliers/{supplier}/documents'
 */
export const store = (args: { supplier: number | { id: number } } | [supplier: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/suppliers/{supplier}/documents',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SupplierDocumentController::store
 * @see app/Http/Controllers/SupplierDocumentController.php:19
 * @route '/suppliers/{supplier}/documents'
 */
store.url = (args: { supplier: number | { id: number } } | [supplier: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { supplier: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { supplier: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    supplier: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        supplier: typeof args.supplier === 'object'
                ? args.supplier.id
                : args.supplier,
                }

    return store.definition.url
            .replace('{supplier}', parsedArgs.supplier.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SupplierDocumentController::store
 * @see app/Http/Controllers/SupplierDocumentController.php:19
 * @route '/suppliers/{supplier}/documents'
 */
store.post = (args: { supplier: number | { id: number } } | [supplier: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SupplierDocumentController::store
 * @see app/Http/Controllers/SupplierDocumentController.php:19
 * @route '/suppliers/{supplier}/documents'
 */
    const storeForm = (args: { supplier: number | { id: number } } | [supplier: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SupplierDocumentController::store
 * @see app/Http/Controllers/SupplierDocumentController.php:19
 * @route '/suppliers/{supplier}/documents'
 */
        storeForm.post = (args: { supplier: number | { id: number } } | [supplier: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
const documents = {
    store: Object.assign(store, store),
}

export default documents